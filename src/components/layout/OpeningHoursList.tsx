import type { SiteSetting } from '@/payload-types'

type Hours = NonNullable<SiteSetting['openingHours']>

const ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const SHORT: Record<string, string> = {
  Monday: 'Mon',
  Tuesday: 'Tue',
  Wednesday: 'Wed',
  Thursday: 'Thu',
  Friday: 'Fri',
  Saturday: 'Sat',
  Sunday: 'Sun',
}

/** "09:00" → "9:00 AM" */
export function to12h(t: string): string {
  const [h, m] = t.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`
}

/** ['Monday','Tuesday','Wednesday'] → "Mon – Wed"; non-consecutive → "Mon, Wed" */
export function formatDays(days: string[]): string {
  const sorted = [...days].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))
  const idx = sorted.map((d) => ORDER.indexOf(d))
  const consecutive = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1)
  if (sorted.length > 2 && consecutive) return `${SHORT[sorted[0]]} – ${SHORT[sorted[sorted.length - 1]]}`
  return sorted.map((d) => SHORT[d]).join(', ')
}

/** Renders only what the owner entered in Site Settings. Nothing when empty. */
export function OpeningHoursList({ hours, note, className }: { hours: Hours; note?: string | null; className?: string }) {
  if (!hours.length) return null
  return (
    <div className={className}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        {hours.map((row) => (
          <div key={row.id ?? row.days.join()} className="contents">
            <dt>{formatDays(row.days)}</dt>
            <dd className="tabular">
              {to12h(row.opens)} – {to12h(row.closes)}
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-2">{note}</p>}
    </div>
  )
}
