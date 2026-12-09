/**
 * Pure helpers for formatting business details consistently (NAP) everywhere.
 * Safe to use in server and client components.
 */
import { DEFAULT_WHATSAPP_MESSAGE } from './constants'

/** "9031770186" → "+91 90317 70186" */
export function formatPhone(mobile: string): string {
  const d = mobile.replace(/\D/g, '').slice(-10)
  if (d.length !== 10) return mobile
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`
}

/** "9031770186" → "tel:+919031770186" */
export function telHref(mobile: string): string {
  const d = mobile.replace(/\D/g, '').slice(-10)
  return `tel:+91${d}`
}

export function mailHref(email: string, subject?: string): string {
  return `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
}

/** Builds a wa.me click-to-chat link with a prefilled message. */
export function whatsappHref(number: string, message: string = DEFAULT_WHATSAPP_MESSAGE): string {
  const digits = number.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export function serviceWhatsappMessage(businessName: string, serviceTitle: string): string {
  return `Hello ${businessName}, I would like to enquire about ${serviceTitle}. Please share the details.`
}

type AddressLike = {
  streetAddress: string
  locality: string
  city: string
  state: string
  postalCode?: string | null
  country?: string | null
}

/** Single-line address, identical everywhere on the site. */
export function formatAddress(a: AddressLike, opts: { includeCountry?: boolean } = {}): string {
  const cityPart = a.postalCode ? `${a.city} ${a.postalCode}` : a.city
  const parts = [a.streetAddress, a.locality, cityPart, a.state]
  if (opts.includeCountry && a.country) parts.push(a.country)
  return parts.filter(Boolean).join(', ')
}

/** Address split into display lines. */
export function addressLines(a: AddressLike): string[] {
  return [
    a.streetAddress,
    a.locality,
    [a.postalCode ? `${a.city} ${a.postalCode}` : a.city, a.state].join(', '),
  ]
}

/** Resolved public site URL: admin "Production domain" → env → localhost. No trailing slash. */
export function resolveSiteUrl(siteUrlSetting?: string | null): string {
  const url = siteUrlSetting || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  return url.replace(/\/$/, '')
}

export type BookingSummary = {
  name?: string
  mobile?: string
  carBrand?: string
  carModel?: string
  registration?: string
  service?: string
  date?: string
  time?: string
  description?: string
  reference?: string
  pickup?: {
    address?: string
    landmark?: string
    area?: string
    time?: string
    drop?: boolean
    mapUrl?: string | null
  } | null
}

/** WhatsApp message with every booking detail the visitor entered (blank lines skipped). */
export function bookingWhatsappMessage(businessName: string, b: BookingSummary): string {
  const car = [b.carBrand, b.carModel].filter(Boolean).join(' ')
  const lines = [
    `Hello ${businessName}, I would like to book a car service.`,
    '',
    b.reference && `Request no.: ${b.reference}`,
    b.name && `Name: ${b.name}`,
    b.mobile && `Mobile: ${b.mobile}`,
    car && `Car: ${car}`,
    b.registration && `Registration: ${b.registration}`,
    b.service && `Service: ${b.service}`,
    b.date && `Preferred date: ${b.date}`,
    b.time && `Preferred time: ${b.time}`,
    b.description && `Details: ${b.description}`,
    ...(b.pickup
      ? [
          '',
          'Pickup: Yes',
          b.pickup.address && `Pickup address: ${b.pickup.address}`,
          b.pickup.landmark && `Landmark: ${b.pickup.landmark}`,
          b.pickup.area && `Area: ${b.pickup.area}`,
          b.pickup.time && `Preferred pickup time: ${b.pickup.time}`,
          `Drop back after service: ${b.pickup.drop ? 'Yes' : 'No'}`,
          b.pickup.mapUrl && `Map: ${b.pickup.mapUrl}`,
        ]
      : []),
    '',
    'Please call me to confirm. Thank you.',
  ]
  return (lines.filter((l) => typeof l === 'string') as string[]).join(String.fromCharCode(10))
}

/** Customer's 10-digit mobile → wa.me link (adds India's 91). */
export function customerWhatsappHref(mobile: string, message?: string): string {
  const d = mobile.replace(/\D/g, '').slice(-10)
  return `https://wa.me/91${d}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}
