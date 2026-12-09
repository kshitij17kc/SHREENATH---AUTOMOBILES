import type { ReactNode } from 'react'

import { RefCode } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'

import { HsrpPlate } from './HsrpPlate'

type Props = {
  name: string
  vehicle: string
  registration: string
  service: { title: string; refCode: string } | null
  date: string
  time: string
  /** Set after a successful submission (the Payload booking id). */
  reference: string | null
  /** Shown when the visitor asks for pickup. */
  pickup?: { area: string; drop: boolean } | null
  className?: string
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] items-baseline gap-3 border-t border-steel py-3">
      <dt className="label text-muted">{label}</dt>
      <dd className="min-w-0 text-small break-words text-white">
        {value || <span className="text-muted">—</span>}
      </dd>
    </div>
  )
}

/**
 * Updates live as the visitor types. Not a live region on purpose: announcing
 * every keystroke would be noise; the form itself is the accessible source.
 */
export function LiveJobCard({
  name,
  vehicle,
  registration,
  service,
  date,
  time,
  reference,
  pickup,
  className,
}: Props) {
  return (
    <section
      aria-label="Job card preview"
      className={cn(
        'relative isolate overflow-hidden rounded-(--radius-card) border border-steel bg-graphite p-6 text-mist shadow-[0_30px_60px_-30px_rgb(10_12_16/0.6)] sm:p-8',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="texture-grid pointer-events-none absolute inset-0 -z-10 opacity-70"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--color-electric),transparent)]"
      />

      <div className="flex items-center justify-between gap-4">
        <p className="label inline-flex items-center gap-2 text-white">
          <span
            aria-hidden="true"
            className={cn(
              'size-2 rounded-full',
              reference ? 'bg-success' : 'animate-pulse bg-electric motion-reduce:animate-none',
            )}
          />
          Job card
        </p>
        <span className="tabular font-mono text-small text-mist">
          Ref: {reference ? `#${reference}` : 'pending'}
        </span>
      </div>

      <HsrpPlate registration={registration} className="mt-6" />

      <dl className="mt-6">
        <Row label="Customer" value={name} />
        <Row label="Vehicle" value={vehicle} />
        <Row
          label="Service"
          value={
            service ? (
              <span className="flex flex-wrap items-center gap-2">
                <RefCode code={service.refCode} />
                {service.title}
              </span>
            ) : null
          }
        />
        <Row label="Date" value={date} />
        <Row label="Time" value={time} />
        {pickup && (
          <Row
            label="Pickup"
            value={
              <span>
                Yes{pickup.area ? ` · ${pickup.area}` : ''}
                {pickup.drop && <span className="block text-mist">Drop back after service</span>}
              </span>
            }
          />
        )}
        <Row
          label="Status"
          value={
            reference ? (
              'Request received · awaiting call'
            ) : (
              <span className="text-mist">Not sent yet</span>
            )
          }
        />
      </dl>

      <p className="mt-4 border-t border-steel pt-4 text-small text-muted">
        This is a request, not a confirmed booking. The workshop calls you to confirm the slot.
      </p>
    </section>
  )
}
