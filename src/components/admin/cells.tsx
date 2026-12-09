'use client'

import React from 'react'

import { BOOKING_STATUS_LABELS, ENQUIRY_STATUS_LABELS } from '@/lib/constants'

const LABELS: Record<string, string> = { ...BOOKING_STATUS_LABELS, ...ENQUIRY_STATUS_LABELS }

/** List column: coloured status badge (Pending, Contacted, Confirmed, …). */
export function StatusCell({ cellData }: { cellData?: unknown }) {
  if (typeof cellData !== 'string' || !cellData) return <span className="sa-muted">—</span>
  return <span className={`sa-badge sa-badge--${cellData}`}>{LABELS[cellData] ?? cellData}</span>
}

/** List column: "Pickup" badge when requested, a dash otherwise. */
export function PickupCell({ cellData }: { cellData?: unknown }) {
  return cellData ? (
    <span className="sa-badge sa-badge--pickup">Yes</span>
  ) : (
    <span className="sa-muted">—</span>
  )
}
