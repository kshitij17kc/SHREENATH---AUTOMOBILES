'use server'

/**
 * Public form submissions. The REST/GraphQL APIs refuse anonymous creates on
 * bookings and enquiries; this is the only way in:
 * Zod validation → honeypot → Turnstile (if configured) → rate limit → Payload Local API.
 */
import { headers } from 'next/headers'

import { HONEYPOT_FIELD, type FormResult } from '@/lib/forms'
import { getPayloadClient } from '@/lib/payload'
import { pickupEnabled } from '@/lib/pickup'
import { checkRateLimit } from '@/lib/rate-limit'
import { verifyTurnstile } from '@/lib/turnstile'
import { bookingSchema, enquirySchema, fieldErrorsOf } from '@/lib/validation/schemas'

const SAVE_FAILED =
  'Sorry, we could not save your request right now. Please send the details on WhatsApp or call the workshop.'
const TOO_MANY =
  'Too many requests from this connection. Please wait a few minutes, or contact us on WhatsApp or by phone.'
const VERIFY_FAILED =
  'We could not verify that you are human. Please try again, or contact us on WhatsApp.'

/** In development, say exactly why nothing was saved; visitors in production get the friendly message. */
function notConfigured(kind: 'booking' | 'enquiry'): FormResult {
  console.warn(`[${kind}] DATABASE_URI is not set: ${kind} not saved.`)
  const message = kind === 'booking' ? SAVE_FAILED : SAVE_FAILED.replace('request', 'message')
  return {
    status: 'error',
    message:
      process.env.NODE_ENV === 'development'
        ? `${message} (Developer note: DATABASE_URI is empty in .env, so there is no database to save to.)`
        : message,
  }
}

async function clientIp(): Promise<string> {
  const h = await headers()
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
}

function text(formData: FormData, key: string): string | undefined {
  const v = formData.get(key)
  return typeof v === 'string' ? v : undefined
}

/** Shared spam checks. Returns a result to send back, or null to continue. */
async function guard(
  formData: FormData,
  bucket: 'booking' | 'enquiry',
): Promise<FormResult | null> {
  // Bots fill the hidden field; give them a quiet "success" and save nothing.
  if (text(formData, HONEYPOT_FIELD)) return { status: 'success' }
  const ip = await clientIp()
  if (!(await verifyTurnstile(formData.get('cf-turnstile-response'), ip)))
    return { status: 'error', message: VERIFY_FAILED }
  if (!(await checkRateLimit(bucket, ip))) return { status: 'error', message: TOO_MANY }
  return null
}

export async function submitBooking(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const parsed = bookingSchema.safeParse({
    name: text(formData, 'name'),
    mobile: text(formData, 'mobile'),
    carBrand: text(formData, 'carBrand'),
    carModel: text(formData, 'carModel'),
    registration: text(formData, 'registration'),
    service: text(formData, 'service'),
    preferredDate: text(formData, 'preferredDate'),
    preferredTime: text(formData, 'preferredTime'),
    description: text(formData, 'description'),
    source: text(formData, 'source'),
    pickupRequested: text(formData, 'pickupRequested'),
    pickupAddress: text(formData, 'pickupAddress'),
    pickupLandmark: text(formData, 'pickupLandmark'),
    pickupArea: text(formData, 'pickupArea'),
    pickupTime: text(formData, 'pickupTime'),
    dropRequested: text(formData, 'dropRequested'),
    pickupLat: text(formData, 'pickupLat'),
    pickupLng: text(formData, 'pickupLng'),
  })
  if (!parsed.success) return { status: 'invalid', fieldErrors: fieldErrorsOf(parsed.error) }

  const blocked = await guard(formData, 'booking')
  if (blocked) return blocked

  if (!process.env.DATABASE_URI) return notConfigured('booking')

  try {
    const payload = await getPayloadClient()
    const data = parsed.data
    // Only visible services can be booked (anonymous access rules apply).
    const service = await payload.find({
      collection: 'services',
      where: { slug: { equals: data.service } },
      limit: 1,
      depth: 0,
      overrideAccess: false,
    })
    if (!service.docs[0])
      return {
        status: 'invalid',
        fieldErrors: { service: 'Please choose a service from the list.' },
      }

    // Pickup is saved only when requested and the owner has not switched the service off.
    let pickupOn = true
    try {
      pickupOn = pickupEnabled(
        await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: false }),
      )
    } catch {
      // Settings unreadable: keep the visitor's request rather than silently dropping it.
    }
    const pickup =
      pickupOn && data.pickupRequested
        ? {
            pickupRequested: true,
            pickupAddress: data.pickupAddress,
            pickupLandmark: data.pickupLandmark,
            pickupArea: data.pickupArea,
            pickupTime: data.pickupTime,
            dropRequested: data.dropRequested,
            pickupLat: data.pickupLat,
            pickupLng: data.pickupLng,
          }
        : { pickupRequested: false, dropRequested: false }

    const doc = await payload.create({
      collection: 'bookings',
      data: {
        name: data.name,
        mobile: data.mobile,
        carBrand: data.carBrand,
        carModel: data.carModel,
        registration: data.registration,
        service: service.docs[0].id,
        // Stored as midday IST so the calendar date never shifts across time zones.
        preferredDate: new Date(`${data.preferredDate}T12:00:00+05:30`).toISOString(),
        preferredTime: data.preferredTime as 'morning' | 'afternoon' | 'evening',
        description: data.description,
        source: data.source,
        ...pickup,
        status: 'pending',
      },
    })
    return { status: 'success', reference: String(doc.id) }
  } catch (error) {
    console.error('[booking] could not save booking:', error)
    return { status: 'error', message: SAVE_FAILED }
  }
}

export async function submitEnquiry(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const parsed = enquirySchema.safeParse({
    name: text(formData, 'name'),
    mobile: text(formData, 'mobile'),
    email: text(formData, 'email'),
    message: text(formData, 'message'),
  })
  if (!parsed.success) return { status: 'invalid', fieldErrors: fieldErrorsOf(parsed.error) }

  const blocked = await guard(formData, 'enquiry')
  if (blocked) return blocked

  if (!process.env.DATABASE_URI) return notConfigured('enquiry')

  try {
    const payload = await getPayloadClient()
    const doc = await payload.create({
      collection: 'enquiries',
      data: { ...parsed.data, status: 'new' },
    })
    return { status: 'success', reference: String(doc.id) }
  } catch (error) {
    console.error('[enquiry] could not save enquiry:', error)
    return { status: 'error', message: SAVE_FAILED.replace('request', 'message') }
  }
}
