/**
 * Pickup & drop: one switch in Site Settings ("Pickup service available")
 * controls every mention on the site, the booking form section and the JSON-LD.
 * An empty setting counts as ON (the workshop offers pickup); only an explicit
 * "off" hides it. Wording stays factual: no "free", no distance limits, unless
 * the owner writes them in "Pickup details".
 */
import type { SiteSetting } from '@/payload-types'

export const PICKUP_LABEL = 'Pickup & Drop Available'
export const PICKUP_TITLE = 'Pickup & Drop'
export const PICKUP_TEXT =
  'We can collect your car and bring it back after the work. Ask when you book, call or WhatsApp.'
export const PICKUP_FORM_NOTE =
  'Pickup is subject to availability. The workshop will confirm timing and any charges when they call you.'

export type PickupInfo = { label: string; title: string; text: string; details: string | null }

type PickupSettings = Pick<SiteSetting, 'pickupAvailable' | 'pickupDetails'>

/** True unless the owner has explicitly switched pickup off. */
export function pickupEnabled(settings: Partial<PickupSettings> | null | undefined): boolean {
  return settings?.pickupAvailable !== false
}

/** Null when the owner has switched pickup off; otherwise the shared wording. */
export function pickupInfo(settings: PickupSettings): PickupInfo | null {
  if (!pickupEnabled(settings)) return null
  // Trailing full stop dropped: callers add their own punctuation.
  const details = settings.pickupDetails?.trim().replace(/[.\s]+$/, '') || null
  return { label: PICKUP_LABEL, title: PICKUP_TITLE, text: PICKUP_TEXT, details }
}

export type PickupLocation = {
  lat?: number | null
  lng?: number | null
  address?: string | null
  landmark?: string | null
  area?: string | null
  city?: string | null
}

/** Google Maps link: exact coordinates when captured, otherwise the typed address. */
export function pickupMapUrl(p: PickupLocation): string | null {
  const hasCoords =
    typeof p.lat === 'number' &&
    typeof p.lng === 'number' &&
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lng)
  const query = hasCoords
    ? `${p.lat!.toFixed(6)},${p.lng!.toFixed(6)}`
    : [p.address, p.landmark, p.area, p.city]
        .map((s) => s?.trim())
        .filter(Boolean)
        .join(', ')
  return query
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : null
}
