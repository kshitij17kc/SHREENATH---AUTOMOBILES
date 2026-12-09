import type { Payload, TypedUser } from 'payload'
import Link from 'next/link'
import React, { Suspense } from 'react'

import { UPCOMING_DAYS, adminDocUrl, adminListUrl, indiaDayRange } from '@/lib/admin-links'
import {
  BOOKING_STATUSES,
  BOOKING_STATUS_LABELS,
  ENQUIRY_STATUS_LABELS,
  TIME_SLOTS,
  type BookingStatus,
  type EnquiryStatus,
} from '@/lib/constants'
import { addDays, formatBookingDate, todayInIndia } from '@/lib/dates'
import { bookingReplyMessage, enquiryReplyMessage } from '@/lib/admin-messages'
import { customerWhatsappHref, formatPhone, telHref } from '@/lib/site'
import type { Booking, Enquiry, Service } from '@/payload-types'

type Props = { payload: Payload; user?: TypedUser | null }

const slotOrder = (t: string) => TIME_SLOTS.findIndex((s) => s.value === t)
const slotLabel = (t: string) => TIME_SLOTS.find((s) => s.value === t)?.label ?? t
const serviceTitle = (s: Booking['service']) =>
  typeof s === 'object' && s ? (s as Service).title : ''
const dateOnly = (iso: string) => iso.slice(0, 10)
/** Stored as midday IST, so the UTC date is the India date. */
const bookingDay = (b: Booking) => formatBookingDate(dateOnly(b.preferredDate))

/** Shown above Payload's collection cards on /admin. */
export function Dashboard(props: Props) {
  return (
    <section className="sa-dash" aria-labelledby="sa-dash-title">
      <header className="sa-dash__header">
        <div>
          <p className="sa-dash__eyebrow">Workshop dashboard</p>
          <h1 id="sa-dash-title" className="sa-dash__title">
            {greeting()}
            {props.user && 'name' in props.user && props.user.name
              ? `, ${String(props.user.name).split(' ')[0]}`
              : ''}
            .
          </h1>
          <p className="sa-dash__sub">{formatBookingDate(todayInIndia())} · India time</p>
        </div>
        <nav className="sa-dash__actions" aria-label="Quick links">
          <Link
            className="btn btn--style-primary btn--size-small"
            href={adminListUrl('bookings', { status: { equals: 'pending' } })}
          >
            New requests
          </Link>
          <Link
            className="btn btn--style-secondary btn--size-small"
            href="/admin/collections/bookings"
          >
            All bookings
          </Link>
          <Link
            className="btn btn--style-secondary btn--size-small"
            href="/admin/globals/site-settings"
          >
            Site settings
          </Link>
        </nav>
      </header>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardData {...props} />
      </Suspense>
    </section>
  )
}

function greeting(): string {
  const hour = Number(
    new Date().toLocaleString('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      hour12: false,
    }),
  )
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}

async function loadDashboard(payload: Payload, user: Props['user']) {
  const today = todayInIndia()
  const asUser = { overrideAccess: false, user } as const
  const active = { status: { not_in: ['cancelled', 'completed'] } }

  const [counts, todays, upcoming, pickups, enquiries, newEnquiries] = await Promise.all([
    Promise.all(
      BOOKING_STATUSES.map(async (s) => {
        const { totalDocs } = await payload.count({
          collection: 'bookings',
          where: { status: { equals: s } },
          ...asUser,
        })
        return [s, totalDocs] as const
      }),
    ),
    payload.find({
      collection: 'bookings',
      where: { preferredDate: indiaDayRange(today) },
      depth: 1,
      limit: 50,
      ...asUser,
    }),
    payload.find({
      collection: 'bookings',
      where: { and: [{ preferredDate: indiaDayRange(addDays(today, 1), UPCOMING_DAYS) }, active] },
      sort: 'preferredDate',
      depth: 1,
      limit: 8,
      ...asUser,
    }),
    payload.find({
      collection: 'bookings',
      where: {
        and: [
          { preferredDate: indiaDayRange(today) },
          { pickupRequested: { equals: true } },
          active,
        ],
      },
      depth: 1,
      limit: 20,
      ...asUser,
    }),
    payload.find({ collection: 'enquiries', sort: '-createdAt', depth: 0, limit: 5, ...asUser }),
    payload.count({ collection: 'enquiries', where: { status: { equals: 'new' } }, ...asUser }),
  ])

  const bySlot = (a: Booking, b: Booking) => slotOrder(a.preferredTime) - slotOrder(b.preferredTime)
  return {
    today,
    counts: Object.fromEntries(counts) as Record<BookingStatus, number>,
    todays: [...todays.docs].sort(bySlot),
    todaysTotal: todays.totalDocs,
    upcoming: upcoming.docs,
    upcomingTotal: upcoming.totalDocs,
    pickups: [...pickups.docs].sort(bySlot),
    enquiries: enquiries.docs,
    newEnquiries: newEnquiries.totalDocs,
  }
}

async function DashboardData({ payload, user }: Props) {
  let data: Awaited<ReturnType<typeof loadDashboard>>
  try {
    data = await loadDashboard(payload, user)
  } catch (error) {
    payload.logger.error({ err: error, msg: '[dashboard] could not load' })
    return (
      <div className="sa-dash__error" role="alert">
        <strong>The dashboard could not load right now.</strong>
        <span>This is usually a brief database or network problem. Bookings are still safe.</span>
        <Link className="btn btn--style-secondary btn--size-small" href="/admin">
          Try again
        </Link>
      </div>
    )
  }

  const { today, counts } = data
  const tomorrow = addDays(today, 1)
  return (
    <>
      <ul className="sa-dash__stats" aria-label="Bookings by status">
        {BOOKING_STATUSES.map((s) => (
          <li key={s}>
            <Link
              className={`sa-stat sa-stat--${s}`}
              href={adminListUrl('bookings', { status: { equals: s } })}
            >
              <span className="sa-stat__value">{counts[s]}</span>
              <span className="sa-stat__label">{BOOKING_STATUS_LABELS[s]}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            className="sa-stat sa-stat--enquiry"
            href={adminListUrl('enquiries', { status: { equals: 'new' } })}
          >
            <span className="sa-stat__value">{data.newEnquiries}</span>
            <span className="sa-stat__label">New enquiries</span>
          </Link>
        </li>
      </ul>

      <div className="sa-dash__grid">
        <Panel
          title="Today's bookings"
          count={data.todaysTotal}
          href={adminListUrl('bookings', { preferredDate: indiaDayRange(today) })}
          empty="No bookings for today."
        >
          {data.todays.map((b) => (
            <BookingRow key={b.id} booking={b} showDate={false} />
          ))}
        </Panel>

        <Panel
          title="Pickups today"
          count={data.pickups.length}
          href={adminListUrl('bookings', {
            preferredDate: indiaDayRange(today),
            pickupRequested: { equals: true },
          })}
          empty="No pickup requests for today."
        >
          {data.pickups.map((b) => (
            <li key={b.id} className="sa-row">
              <div className="sa-row__main">
                <Link className="sa-row__title" href={adminDocUrl('bookings', b.id)}>
                  {b.name} · {slotLabel(b.preferredTime).split(' (')[0]}
                  {b.pickupTime ? ` · pickup ${b.pickupTime}` : ''}
                </Link>
                <span className="sa-row__meta">
                  {[b.pickupArea, b.pickupLandmark].filter(Boolean).join(' · ')}
                  {b.dropRequested ? ' · drop back' : ''}
                </span>
              </div>
              <div className="sa-row__actions">
                {b.pickupMapLink && (
                  <a href={b.pickupMapLink} target="_blank" rel="noopener noreferrer">
                    Map ↗
                  </a>
                )}
                <a href={telHref(b.mobile)}>Call</a>
              </div>
            </li>
          ))}
        </Panel>

        <Panel
          title={`Upcoming (next ${UPCOMING_DAYS} days)`}
          count={data.upcomingTotal}
          href={adminListUrl('bookings', {
            and: [
              { preferredDate: indiaDayRange(tomorrow, UPCOMING_DAYS) },
              { status: { not_in: ['cancelled', 'completed'] } },
            ],
          })}
          empty="Nothing booked for the coming week yet."
        >
          {data.upcoming.map((b) => (
            <BookingRow key={b.id} booking={b} showDate />
          ))}
        </Panel>

        <Panel
          title="Latest enquiries"
          count={data.newEnquiries}
          countLabel="new"
          href="/admin/collections/enquiries"
          empty="No enquiries yet."
        >
          {data.enquiries.map((e) => (
            <EnquiryRow key={e.id} enquiry={e} />
          ))}
        </Panel>
      </div>
    </>
  )
}

function Panel({
  title,
  count,
  countLabel,
  href,
  empty,
  children,
}: {
  title: string
  count: number
  countLabel?: string
  href: string
  empty: string
  children: React.ReactNode
}) {
  const items = React.Children.toArray(children)
  return (
    <section className="sa-panel">
      <header className="sa-panel__head">
        <h2 className="sa-panel__title">
          {title}{' '}
          <span className="sa-panel__count">{countLabel ? `${count} ${countLabel}` : count}</span>
        </h2>
        <a className="sa-panel__link" href={href}>
          View all →
        </a>
      </header>
      {items.length > 0 ? (
        <ul className="sa-panel__list">{items}</ul>
      ) : (
        <p className="sa-panel__empty">{empty}</p>
      )}
    </section>
  )
}

function StatusBadge({ status, labels }: { status: string; labels: Record<string, string> }) {
  return <span className={`sa-badge sa-badge--${status}`}>{labels[status] ?? status}</span>
}

function BookingRow({ booking: b, showDate }: { booking: Booking; showDate: boolean }) {
  const when = [showDate ? bookingDay(b) : null, slotLabel(b.preferredTime).split(' (')[0]]
    .filter(Boolean)
    .join(' · ')
  return (
    <li className="sa-row">
      <div className="sa-row__main">
        <Link className="sa-row__title" href={adminDocUrl('bookings', b.id)}>
          {b.name} <span className="sa-row__ref">#{b.id}</span>
        </Link>
        <span className="sa-row__meta">
          {when} · {[b.carBrand, b.carModel].join(' ')} · {serviceTitle(b.service)}
          {b.pickupRequested ? ' · pickup' : ''}
        </span>
      </div>
      <div className="sa-row__actions">
        <StatusBadge status={b.status} labels={BOOKING_STATUS_LABELS} />
        <a href={telHref(b.mobile)} aria-label={`Call ${b.name} on ${formatPhone(b.mobile)}`}>
          Call
        </a>
        <a
          href={customerWhatsappHref(
            b.mobile,
            bookingReplyMessage({
              name: b.name,
              id: b.id,
              date: bookingDay(b),
              time: slotLabel(b.preferredTime),
            }),
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${b.name}`}
        >
          WhatsApp
        </a>
      </div>
    </li>
  )
}

function EnquiryRow({ enquiry: e }: { enquiry: Enquiry }) {
  return (
    <li className="sa-row">
      <div className="sa-row__main">
        <Link className="sa-row__title" href={adminDocUrl('enquiries', e.id)}>
          {e.name}
        </Link>
        <span className="sa-row__meta sa-row__meta--clamp">{e.message}</span>
      </div>
      <div className="sa-row__actions">
        <StatusBadge status={e.status as EnquiryStatus} labels={ENQUIRY_STATUS_LABELS} />
        <a href={telHref(e.mobile)}>Call</a>
        <a
          href={customerWhatsappHref(e.mobile, enquiryReplyMessage(e))}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>
      </div>
    </li>
  )
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <ul className="sa-dash__stats">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i}>
            <span className="sa-stat sa-skeleton" style={{ height: 88 }} />
          </li>
        ))}
      </ul>
      <div className="sa-dash__grid">
        {Array.from({ length: 4 }, (_, i) => (
          <section key={i} className="sa-panel">
            <span className="sa-skeleton" style={{ height: 18, width: '40%' }} />
            {Array.from({ length: 3 }, (_, j) => (
              <span key={j} className="sa-skeleton" style={{ height: 44, marginTop: 14 }} />
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
