'use client'

import { useFormFields } from '@payloadcms/ui'
import React from 'react'

const ITEMS: { path: string; label: string; tab: string }[] = [
  { path: 'openingHours', label: 'Opening hours', tab: 'Opening hours' },
  { path: 'address.postalCode', label: 'PIN code', tab: 'Business' },
  { path: 'mapEmbedUrl', label: 'Google Maps embed URL', tab: 'Location' },
  { path: 'directionsUrl', label: 'Directions URL', tab: 'Location' },
  { path: 'latitude', label: 'Map coordinates', tab: 'Location' },
  {
    path: 'googleBusinessProfileUrl',
    label: 'Google Business Profile URL',
    tab: 'Google & social',
  },
  { path: 'googleReviewUrl', label: 'Google review URL', tab: 'Google & social' },
  { path: 'social.facebook', label: 'Facebook', tab: 'Google & social' },
  { path: 'social.instagram', label: 'Instagram', tab: 'Google & social' },
  { path: 'siteUrl', label: 'Production domain', tab: 'SEO & tracking' },
  { path: 'googleSiteVerification', label: 'Search Console verification', tab: 'SEO & tracking' },
  { path: 'analyticsId', label: 'Analytics ID (optional)', tab: 'SEO & tracking' },
]

function isFilled(value: unknown): boolean {
  if (value === null || value === undefined) return false
  if (typeof value === 'number') return value > 0 || !Number.isNaN(value)
  if (typeof value === 'string') return value.trim().length > 0
  if (Array.isArray(value)) return value.length > 0
  return true
}

/**
 * Shown at the top of Site Settings: lists the details the owner still needs
 * to fill in before launch. Updates live as fields are edited.
 */
export const LaunchChecklist: React.FC = () => {
  const values = useFormFields(([fields]) =>
    ITEMS.map((item) => {
      const field = fields[item.path]
      // Array fields store their row count as the value.
      return isFilled(field?.value) && field?.value !== 0
    }),
  )

  const missing = ITEMS.filter((_, i) => !values[i])

  if (missing.length === 0) {
    return (
      <div className="sa-checklist sa-checklist--done" role="status">
        <strong>Launch checklist complete.</strong> All business details are filled in.
      </div>
    )
  }

  return (
    <div className="sa-checklist" role="status">
      <strong>Not set yet ({missing.length})</strong>
      <p>These are hidden on the website until you fill them in. Never enter placeholder values.</p>
      <ul>
        {missing.map((m) => (
          <li key={m.path}>
            {m.label} <span>· {m.tab} tab</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
