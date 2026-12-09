import 'server-only'

import type { Payload } from 'payload'
import { cache } from 'react'

import type { Brand, Gallery, Service, SiteSetting, Testimonial } from '@/payload-types'

import { fallbackBrands, fallbackServices, fallbackSiteSettings } from './fallback-content'
import { getPayloadClient } from './payload'

/**
 * Public-facing queries. `overrideAccess: false` makes Payload apply the
 * collection access rules for an anonymous visitor, so only `visible`
 * documents are ever returned to the website.
 *
 * If the database is unavailable, each query logs the reason and returns the
 * seeded defaults so the public site still renders. After a failure, the
 * database is not retried for RETRY_AFTER_MS, so a dead connection doesn't
 * slow down every request.
 */

const RETRY_AFTER_MS = 30_000
let lastFailureAt = 0
let lastLoggedReason = ''

function describe(error: unknown): string {
  if (error instanceof Error) {
    const cause = (error as Error & { cause?: unknown }).cause
    const inner = cause instanceof Error && cause.message ? ` (${cause.message})` : ''
    return (error.message || error.name) + inner
  }
  return String(error ?? 'unknown error')
}

function reportFailure(label: string, reason: string) {
  lastFailureAt = Date.now()
  // Log each distinct reason once per process instead of on every request.
  if (reason !== lastLoggedReason) {
    lastLoggedReason = reason
    // warn, not error: the site handles this, and dev mode surfaces console.error as an overlay "Issue".
    console.warn(`[content] ${label}: database unavailable, using seeded defaults. Reason: ${reason}`)
  }
}

async function withFallback<T>(label: string, fallback: T, run: (payload: Payload) => Promise<T>): Promise<T> {
  if (!process.env.DATABASE_URI) {
    reportFailure(label, 'DATABASE_URI is not set in .env')
    return fallback
  }
  if (Date.now() - lastFailureAt < RETRY_AFTER_MS) return fallback

  try {
    const payload = await getPayloadClient()
    const result = await run(payload)
    if (lastLoggedReason) {
      console.info('[content] database connection restored.')
      lastLoggedReason = ''
    }
    return result
  } catch (error) {
    reportFailure(label, describe(error))
    return fallback
  }
}

export const getSiteSettings = cache(
  async (): Promise<SiteSetting> =>
    withFallback('site settings', fallbackSiteSettings, async (payload) => {
      const settings = await payload.findGlobal({ slug: 'site-settings', depth: 1, overrideAccess: false })
      // An unseeded database returns an empty global: use the seeded business details until `npm run seed` runs.
      if (!settings.phonePrimary || !settings.businessName) {
        reportFailure('site settings', 'Site Settings are empty. Run `npm run seed`.')
        return fallbackSiteSettings
      }
      return settings
    }),
)

export const getServices = cache(
  async (): Promise<Service[]> =>
    withFallback('services', fallbackServices, async (payload) => {
      const res = await payload.find({ collection: 'services', sort: 'order', limit: 100, depth: 1, overrideAccess: false })
      return res.docs
    }),
)

export const getBrands = cache(
  async (): Promise<Brand[]> =>
    withFallback('brands', fallbackBrands, async (payload) => {
      const res = await payload.find({ collection: 'brands', sort: 'order', limit: 100, depth: 1, overrideAccess: false })
      return res.docs
    }),
)

/** Visible gallery items, images populated. Empty until photos are uploaded in admin. */
export const getGallery = cache(
  async (): Promise<Gallery[]> =>
    withFallback('gallery', [] as Gallery[], async (payload) => {
      const res = await payload.find({ collection: 'gallery', sort: 'order', limit: 60, depth: 1, overrideAccess: false })
      return res.docs
    }),
)

/** Visible, real customer reviews only. Empty until the owner adds them. */
export const getTestimonials = cache(
  async (): Promise<Testimonial[]> =>
    withFallback('testimonials', [] as Testimonial[], async (payload) => {
      const res = await payload.find({ collection: 'testimonials', sort: 'order', limit: 30, depth: 0, overrideAccess: false })
      return res.docs
    }),
)
