import type { PayloadHandler, Where } from 'payload'

import { BOOKING_STATUS_LABELS, TIME_SLOTS } from '../lib/constants'
import type { Booking, Service } from '../payload-types'

/**
 * GET /api/bookings/export-csv: admin-only CSV of bookings, including pickup details.
 * Honours the list view's current filter (?where[...]=...).
 */
const COLUMNS: { header: string; value: (b: Booking) => unknown }[] = [
  { header: 'Request no.', value: (b) => b.id },
  { header: 'Received', value: (b) => b.createdAt },
  { header: 'Status', value: (b) => BOOKING_STATUS_LABELS[b.status] ?? b.status },
  { header: 'Name', value: (b) => b.name },
  { header: 'Mobile', value: (b) => b.mobile },
  { header: 'Car brand', value: (b) => b.carBrand },
  { header: 'Car model', value: (b) => b.carModel },
  { header: 'Registration', value: (b) => b.registration },
  {
    header: 'Service',
    value: (b) => (typeof b.service === 'object' ? (b.service as Service)?.title : b.service),
  },
  { header: 'Preferred date', value: (b) => b.preferredDate?.slice(0, 10) },
  {
    header: 'Preferred time',
    value: (b) => TIME_SLOTS.find((t) => t.value === b.preferredTime)?.label ?? b.preferredTime,
  },
  { header: 'Description', value: (b) => b.description },
  { header: 'Pickup requested', value: (b) => (b.pickupRequested ? 'Yes' : 'No') },
  {
    header: 'Drop back',
    value: (b) => (b.pickupRequested ? (b.dropRequested ? 'Yes' : 'No') : ''),
  },
  { header: 'Pickup address', value: (b) => b.pickupAddress },
  { header: 'Pickup landmark', value: (b) => b.pickupLandmark },
  { header: 'Pickup area', value: (b) => b.pickupArea },
  { header: 'Pickup time', value: (b) => b.pickupTime },
  { header: 'Pickup latitude', value: (b) => b.pickupLat },
  { header: 'Pickup longitude', value: (b) => b.pickupLng },
  { header: 'Pickup map link', value: (b) => b.pickupMapLink },
  { header: 'Source', value: (b) => b.source },
  { header: 'Internal notes', value: (b) => b.internalNotes },
]

/** RFC 4180 quoting, plus a leading ' on values Excel would run as formulas. */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  let s = String(value)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function bookingsToCsv(bookings: Booking[]): string {
  const rows = [
    COLUMNS.map((c) => c.header),
    ...bookings.map((b) => COLUMNS.map((c) => c.value(b))),
  ]
  // BOM so Excel opens UTF-8 (Hindi names, ₹) correctly.
  return (
    String.fromCharCode(0xfeff) + rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n'
  )
}

/** Same fields as the list view's search box (Bookings `listSearchableFields`). */
const SEARCH_FIELDS = [
  'name',
  'mobile',
  'registration',
  'carModel',
  'carBrand',
  'pickupArea',
] as const

/** The list view's filter (`where`) and search box (`search`), combined. */
export function exportWhere(query: Record<string, unknown> | undefined): Where | undefined {
  const filter =
    query?.where && typeof query.where === 'object' ? (query.where as Where) : undefined
  const term = typeof query?.search === 'string' ? query.search.trim() : ''
  const search: Where | undefined = term
    ? { or: SEARCH_FIELDS.map((f) => ({ [f]: { like: term } })) }
    : undefined
  if (filter && search) return { and: [filter, search] }
  return filter ?? search
}

export const exportBookingsCsv: PayloadHandler = async (req) => {
  if (!req.user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  const where = exportWhere(req.query as Record<string, unknown> | undefined)
  const result = await req.payload.find({
    collection: 'bookings',
    where,
    depth: 1,
    pagination: false,
    sort: '-createdAt',
    overrideAccess: false,
    user: req.user,
    req,
  })
  const date = new Date().toISOString().slice(0, 10)
  return new Response(bookingsToCsv(result.docs as Booking[]), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="bookings-${date}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
