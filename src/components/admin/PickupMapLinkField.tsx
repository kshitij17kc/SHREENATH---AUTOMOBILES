'use client'

import { useField, useFormFields } from '@payloadcms/ui'
import React from 'react'

import { pickupMapUrl } from '@/lib/pickup'

/**
 * Booking edit view: "Open in Google Maps" for the pickup location.
 * Uses the server-built link (includes the workshop city); while editing,
 * it falls back to a link built from the current form values.
 */
export function PickupMapLinkField({ path }: { path: string }) {
  const { value } = useField<string | null>({ path })
  const live = useFormFields(([fields]) =>
    pickupMapUrl({
      lat: fields.pickupLat?.value as number | null,
      lng: fields.pickupLng?.value as number | null,
      address: fields.pickupAddress?.value as string | null,
      landmark: fields.pickupLandmark?.value as string | null,
      area: fields.pickupArea?.value as string | null,
    }),
  )
  const hasCoords = useFormFields(([fields]) => typeof fields.pickupLat?.value === 'number')
  const href = value || live

  return (
    <div className="field-type" style={{ marginBottom: 'var(--base)' }}>
      <span className="field-label">Pickup location</span>
      {href ? (
        <p style={{ margin: 0 }}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontWeight: 600, textDecoration: 'underline' }}
          >
            Open in Google Maps ↗
          </a>{' '}
          <span style={{ opacity: 0.7 }}>
            (
            {hasCoords
              ? 'exact location shared by the customer'
              : 'from the typed address; confirm on the call'}
            )
          </span>
        </p>
      ) : (
        <p style={{ margin: 0, opacity: 0.7 }}>No pickup address yet.</p>
      )}
    </div>
  )
}
