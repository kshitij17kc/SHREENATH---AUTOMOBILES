/**
 * Shared Zod schemas: the booking and contact forms validate with these in the
 * browser (instant inline errors) and the Server Actions validate again with
 * the same rules before anything is written.
 */
import { z } from 'zod'

import { TIME_SLOTS } from '../constants'
import { BOOKING_WINDOW_DAYS, addDays, todayInIndia } from '../dates'
import {
  INDIAN_MOBILE_REGEX,
  REGISTRATION_REGEX,
  normaliseIndianMobile,
  normaliseRegistration,
} from './patterns'

const MOBILE_ERROR = 'Enter a valid 10-digit Indian mobile number.'

const requiredText = (label: string, max: number) =>
  z
    .string({ error: `Please enter ${label}.` })
    .trim()
    .min(1, { error: `Please enter ${label}.` })
    .max(max, { error: `Please keep this under ${max} characters.` })

const mobile = z
  .string({ error: MOBILE_ERROR })
  .transform(normaliseIndianMobile)
  .pipe(z.string().regex(INDIAN_MOBILE_REGEX, { error: MOBILE_ERROR }))

/** Empty string → undefined, so optional fields can be left blank. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Please keep this under ${max} characters.` })
    .optional()
    .transform((v) => (v ? v : undefined))

export const BOOKING_FORM_SOURCES = ['website', 'website-accident'] as const

/** Checkbox / toggle: true, "true" or "on" (FormData) → true; anything else → false. */
const flag = z.preprocess((v) => v === true || v === 'true' || v === 'on', z.boolean())

/** Optional coordinate from the Geolocation button; blank → undefined. */
const coordinate = (limit: number) =>
  z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
    z.number({ error: 'Location could not be read.' }).min(-limit).max(limit).optional(),
  )

export const PICKUP_ERRORS = {
  address: 'Please enter the pickup address.',
  area: 'Please enter the area or locality.',
} as const

export const bookingSchema = z
  .object({
    name: requiredText('your name', 80).pipe(
      z.string().min(2, { error: 'Please enter your full name.' }),
    ),
    mobile,
    carBrand: requiredText('the car brand', 40),
    carModel: requiredText('the car model', 60),
    registration: z
      .string()
      .optional()
      .transform((v) => (v ? normaliseRegistration(v) : undefined))
      .refine((v) => !v || REGISTRATION_REGEX.test(v), {
        error: 'Enter a registration number like JH01AB1234.',
      }),
    service: z
      .string({ error: 'Please choose a service.' })
      .trim()
      .min(1, { error: 'Please choose a service.' }),
    preferredDate: z
      .string({ error: 'Please choose a date.' })
      .regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'Please choose a date.' })
      .refine((d) => d >= todayInIndia(), { error: 'Please choose today or a later date.' })
      .refine((d) => d <= addDays(todayInIndia(), BOOKING_WINDOW_DAYS), {
        error: `Please choose a date within the next ${BOOKING_WINDOW_DAYS} days.`,
      }),
    preferredTime: z.enum(TIME_SLOTS.map((t) => t.value) as [string, ...string[]], {
      error: 'Please choose a time.',
    }),
    description: optionalText(1000),
    source: z.enum(BOOKING_FORM_SOURCES).catch('website'),

    // Pickup & drop: optional section; address and area are required only when pickup is requested.
    pickupRequested: flag,
    pickupAddress: optionalText(200),
    pickupLandmark: optionalText(100),
    pickupArea: optionalText(80),
    pickupTime: optionalText(5).refine((v) => !v || /^([01]\d|2[0-3]):[0-5]\d$/.test(v), {
      error: 'Please choose a valid time, or leave it empty.',
    }),
    dropRequested: flag,
    pickupLat: coordinate(90),
    pickupLng: coordinate(180),
  })
  .superRefine(
    (d, ctx) => {
      if (d.pickupRequested !== true) return
      if (typeof d.pickupAddress !== 'string' || d.pickupAddress.length < 5) {
        ctx.addIssue({ code: 'custom', path: ['pickupAddress'], message: PICKUP_ERRORS.address })
      }
      if (typeof d.pickupArea !== 'string' || d.pickupArea.length < 2) {
        ctx.addIssue({ code: 'custom', path: ['pickupArea'], message: PICKUP_ERRORS.area })
      }
    },
    // Run even when other fields are invalid, so every error shows at once.
    { when: () => true },
  )
export type BookingInput = z.input<typeof bookingSchema>
export type BookingData = z.output<typeof bookingSchema>

export const enquirySchema = z.object({
  name: requiredText('your name', 80).pipe(
    z.string().min(2, { error: 'Please enter your full name.' }),
  ),
  mobile,
  email: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined))
    .pipe(z.email({ error: 'Enter a valid email address, or leave it empty.' }).optional()),
  message: z
    .string({ error: 'Please enter your message.' })
    .trim()
    .min(10, { error: 'Please write at least 10 characters.' })
    .max(1000, { error: 'Please keep this under 1000 characters.' }),
})
export type EnquiryInput = z.input<typeof enquirySchema>
export type EnquiryData = z.output<typeof enquirySchema>

/** First error message per field, e.g. { mobile: 'Enter a valid…' }. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    if (!out[key]) out[key] = issue.message
  }
  return out
}
