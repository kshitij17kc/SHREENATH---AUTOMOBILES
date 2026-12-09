/**
 * Links into the Payload admin list views with filters applied, and India-time
 * day boundaries for "today" / "upcoming". Shared by the dashboard (server)
 * and the list quick filters (client).
 */
import { addDays, todayInIndia } from './dates'

type WhereValue = string | number | boolean | WhereValue[] | { [key: string]: WhereValue }

/** { status: { equals: 'pending' } } → "where[status][equals]=pending" (Payload's qs format). */
export function whereQuery(where: Record<string, WhereValue>, prefix = 'where'): string {
  const parts: string[] = []
  const walk = (value: WhereValue, key: string) => {
    if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${key}[${i}]`))
    else if (value !== null && typeof value === 'object')
      for (const [k, v] of Object.entries(value)) walk(v, `${key}[${k}]`)
    else parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
  }
  for (const [k, v] of Object.entries(where)) walk(v, `${prefix}[${k}]`)
  return parts.join('&')
}

export function adminListUrl(collection: string, where?: Record<string, WhereValue>): string {
  const q = where ? whereQuery(where) : ''
  return `/admin/collections/${collection}${q ? `?${q}` : ''}`
}

export function adminDocUrl(collection: string, id: number | string): string {
  return `/admin/collections/${collection}/${id}`
}

/** Start of an India calendar day as an ISO timestamp. */
export function indiaDayStart(date: string): string {
  return new Date(`${date}T00:00:00+05:30`).toISOString()
}

/** preferredDate range for one India day, or from `date` for `days` days. */
export function indiaDayRange(
  date = todayInIndia(),
  days = 1,
): { greater_than_equal: string; less_than: string } {
  return { greater_than_equal: indiaDayStart(date), less_than: indiaDayStart(addDays(date, days)) }
}

export const UPCOMING_DAYS = 7
