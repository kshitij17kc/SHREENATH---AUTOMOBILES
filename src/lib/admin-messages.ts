/**
 * Starting text for WhatsApp replies from the admin. The admin can edit it in
 * WhatsApp before sending. Wording stays neutral: nothing is "confirmed" here.
 */
import { BUSINESS_NAME } from './constants'

export function bookingReplyMessage(b: {
  name?: string | null
  id?: number | string | null
  date?: string | null
  time?: string | null
}): string {
  const who = b.name?.trim() ? ` ${b.name.trim()}` : ''
  const ref = b.id ? ` #${b.id}` : ''
  const when = [b.date, b.time].filter(Boolean).join(', ')
  return `Namaste${who}, this is ${BUSINESS_NAME} about your service request${ref}${when ? ` for ${when}` : ''}.`
}

export function enquiryReplyMessage(e: { name?: string | null }): string {
  const who = e.name?.trim() ? ` ${e.name.trim()}` : ''
  return `Namaste${who}, this is ${BUSINESS_NAME} replying to your enquiry.`
}
