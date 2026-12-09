/**
 * Read-only content used when the database is unavailable (not configured,
 * unreachable, or not yet migrated/seeded). Built from the same seed data the
 * seed script writes, so the public site shows real business details instead
 * of crashing. Owner-only fields (hours, map, socials…) stay empty, as they do
 * in a freshly seeded database.
 */
import { seedBrands, seedServices, seedSettings } from '@/seed/data'
import type { Brand, Service, SiteSetting } from '@/payload-types'

const EPOCH = new Date(0).toISOString()

export const fallbackSiteSettings: SiteSetting = {
  id: 0,
  ...seedSettings,
  address: { ...seedSettings.address, postalCode: null },
  openingHours: [],
  hoursNote: null,
  mapEmbedUrl: null,
  latitude: null,
  longitude: null,
  googleReviewUrl: null,
  social: { facebook: null, instagram: null, youtube: null, justdial: null },
  siteUrl: null,
  ogImage: null,
  googleSiteVerification: null,
  analyticsId: null,
  updatedAt: EPOCH,
  createdAt: EPOCH,
}

export const fallbackServices: Service[] = seedServices.map((s, i) => ({
  id: -(i + 1), // negative ids never collide with real database rows
  title: s.title,
  slug: s.slug,
  refCode: s.refCode,
  icon: s.icon,
  shortDescription: s.shortDescription,
  longDescription: s.longDescription,
  includedItems: s.includedItems.map((text, j) => ({ id: `${s.slug}-i${j}`, text })),
  highlights: s.highlights.map((text, j) => ({ id: `${s.slug}-${j}`, text })),
  image: null,
  seo: { metaTitle: null, metaDescription: null },
  order: (i + 1) * 10,
  visible: true,
  updatedAt: EPOCH,
  createdAt: EPOCH,
}))

export const fallbackBrands: Brand[] = seedBrands.map((b, i) => ({
  id: -(i + 1),
  name: b.name,
  logo: null,
  featured: Boolean(b.featured),
  order: (i + 1) * 10,
  visible: true,
  updatedAt: EPOCH,
  createdAt: EPOCH,
}))
