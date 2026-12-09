'use client'

import { useSearchParams } from 'next/navigation'
import React from 'react'

import { UPCOMING_DAYS, adminListUrl, indiaDayRange, whereQuery } from '@/lib/admin-links'
import { addDays, todayInIndia } from '@/lib/dates'

type Collection = 'bookings' | 'enquiries'
type Pill = { label: string; where?: Parameters<typeof whereQuery>[0] }

function pills(collection: Collection): Pill[] {
  if (collection === 'enquiries') {
    return [
      { label: 'All' },
      { label: 'New', where: { status: { equals: 'new' } } },
      { label: 'Contacted', where: { status: { equals: 'contacted' } } },
      { label: 'Closed', where: { status: { equals: 'closed' } } },
    ]
  }
  const today = todayInIndia()
  return [
    { label: 'All' },
    { label: 'Pending', where: { status: { equals: 'pending' } } },
    { label: 'Today', where: { preferredDate: indiaDayRange(today) } },
    {
      label: `Next ${UPCOMING_DAYS} days`,
      where: {
        and: [
          { preferredDate: indiaDayRange(addDays(today, 1), UPCOMING_DAYS) },
          { status: { not_in: ['cancelled', 'completed'] } },
        ],
      },
    },
    { label: 'Pickup requested', where: { pickupRequested: { equals: true } } },
    { label: 'Confirmed', where: { status: { equals: 'confirmed' } } },
  ]
}

/** Above the list table: one-click filters, and (bookings) CSV export of what is shown. */
export function ListTools({ collection }: { collection: Collection }) {
  const params = useSearchParams()
  const current = new URLSearchParams()
  params.forEach((v, k) => {
    if (k.startsWith('where') || k === 'search') current.append(k, v)
  })
  const currentWhere = Array.from(params.entries())
    .filter(([k]) => k.startsWith('where'))
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .sort()
    .join('&')
  const filtered = current.toString().length > 0

  return (
    <div className="sa-listtools">
      <nav className="sa-listtools__pills" aria-label="Quick filters">
        {pills(collection).map((p) => {
          const q = p.where ? whereQuery(p.where) : ''
          const active = q.split('&').sort().join('&') === currentWhere
          return (
            <a
              key={p.label}
              href={adminListUrl(collection, p.where)}
              className={`sa-pill${active ? ' sa-pill--active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              {p.label}
            </a>
          )
        })}
      </nav>
      {collection === 'bookings' && (
        <a
          className="btn btn--style-secondary btn--size-small sa-listtools__export"
          href={`/api/bookings/export-csv${filtered ? `?${current}` : ''}`}
          download
        >
          {filtered ? 'Export these bookings (CSV)' : 'Export all bookings (CSV)'}
        </a>
      )}
    </div>
  )
}
