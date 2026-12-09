/**
 * Shared, framework-agnostic constants. Safe to import from Payload config,
 * server code and client components.
 */

export const BOOKING_STATUSES = ['pending', 'contacted', 'confirmed', 'completed', 'cancelled'] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Pending',
  contacted: 'Contacted',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const ENQUIRY_STATUSES = ['new', 'contacted', 'closed'] as const
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number]

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  closed: 'Closed',
}

export const BOOKING_SOURCES = ['website', 'website-service-page', 'website-accident', 'phone', 'walk-in', 'whatsapp', 'other'] as const
export type BookingSource = (typeof BOOKING_SOURCES)[number]

export const GALLERY_CATEGORIES = [
  { value: 'exterior', label: 'Workshop Exterior' },
  { value: 'service-bays', label: 'Service Bays' },
  { value: 'washing', label: 'Washing & Cleaning' },
  { value: 'mechanics', label: 'Our Mechanics' },
  { value: 'repairs', label: 'Repairs' },
  { value: 'before-after', label: 'Before & After' },
] as const
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]['value']

/** Preferred time slots offered on the booking form. */
export const TIME_SLOTS = [
  { value: 'morning', label: 'Morning (9 AM – 12 PM)' },
  { value: 'afternoon', label: 'Afternoon (12 PM – 3 PM)' },
  { value: 'evening', label: 'Evening (3 PM – 6 PM)' },
] as const
export type TimeSlot = (typeof TIME_SLOTS)[number]['value']

/** Lucide icon names that can be chosen for a service in /admin. */
export const SERVICE_ICON_NAMES = [
  'Wrench',
  'Cog',
  'Droplets',
  'SprayCan',
  'CarFront',
  'ShieldCheck',
  'Disc3',
  'SteeringWheel',
  'Snowflake',
  'BatteryCharging',
  'Gauge',
  'CalendarCheck',
  'Hammer',
  'Sparkles',
  'Zap',
] as const
export type ServiceIconName = (typeof SERVICE_ICON_NAMES)[number]

export const DAYS_OF_WEEK = [
  { value: 'Monday', label: 'Monday' },
  { value: 'Tuesday', label: 'Tuesday' },
  { value: 'Wednesday', label: 'Wednesday' },
  { value: 'Thursday', label: 'Thursday' },
  { value: 'Friday', label: 'Friday' },
  { value: 'Saturday', label: 'Saturday' },
  { value: 'Sunday', label: 'Sunday' },
] as const

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Shreenath Automobiles, I would like to enquire about car servicing. Please share the details.'

/** Used where Site Settings are not available (admin client components). */
export const BUSINESS_NAME = 'Shreenath Automobiles'

export const DEALER_DISCLAIMER = 'Independent multibrand workshop. Not an authorised dealer of any manufacturer.'

export const BOOKING_SUCCESS_MESSAGE = 'Request received. The workshop will contact you to confirm.'

/** Marker shown in admin descriptions for fields the owner still has to fill in. */
export const NOT_SET_NOTE = '⚠ Leave empty until you have the real value. Hidden on the website while empty.'
