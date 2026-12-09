import { describe, expect, it } from 'vitest'

import { fallbackSiteSettings } from '@/lib/fallback-content'
import { buildAutoRepairJsonLd, sameAsLinks, serializeJsonLd } from '@/lib/structured-data'
import type { SiteSetting } from '@/payload-types'

const GBP = 'https://www.google.com/search?kgmid=/g/11z1wlbzyr'
const DIRECTIONS = 'https://www.google.com/maps/dir/?api=1&destination=Shreenath+Automobiles,+Ratu+Road,+Ranchi'

describe('seeded Google links', () => {
  it('are part of the seeded defaults', () => {
    expect(fallbackSiteSettings.googleBusinessProfileUrl).toBe(GBP)
    expect(fallbackSiteSettings.directionsUrl).toBe(DIRECTIONS)
  })

  it('leave map embed and review URL empty until real links are supplied', () => {
    expect(fallbackSiteSettings.mapEmbedUrl).toBeNull()
    expect(fallbackSiteSettings.googleReviewUrl).toBeNull()
  })
})

describe('AutoRepair JSON-LD', () => {
  const ld = buildAutoRepairJsonLd(fallbackSiteSettings)

  it('includes the Google Business Profile in sameAs', () => {
    expect(ld.sameAs).toEqual([GBP])
  })

  it('uses real NAP data and both phone numbers', () => {
    expect(ld['@type']).toBe('AutoRepair')
    expect(ld.name).toBe('Shreenath Automobiles')
    expect(ld.telephone).toEqual(['+91-9031770186', '+91-7667398584'])
    expect(ld.hasMap).toBe(DIRECTIONS)
  })

  it('never invents ratings, reviews, hours, geo or a PIN code', () => {
    expect(ld).not.toHaveProperty('aggregateRating')
    expect(ld).not.toHaveProperty('review')
    expect(ld).not.toHaveProperty('openingHoursSpecification')
    expect(ld).not.toHaveProperty('geo')
    expect(ld.address).not.toHaveProperty('postalCode')
  })

  it('adds socials, hours and geo only once set, without duplicates', () => {
    const settings: SiteSetting = {
      ...fallbackSiteSettings,
      social: { facebook: 'https://facebook.com/x', instagram: null, youtube: null, justdial: GBP },
      openingHours: [{ days: ['Monday'], opens: '09:00', closes: '19:00' }],
      latitude: 23.36,
      longitude: 85.33,
    }
    expect(sameAsLinks(settings)).toEqual([GBP, 'https://facebook.com/x'])
    const full = buildAutoRepairJsonLd(settings)
    expect(full).toHaveProperty('geo')
    expect(full).toHaveProperty('openingHoursSpecification')
  })

  it('serialises without allowing a </script> breakout', () => {
    const out = serializeJsonLd({ name: '</script><b>' })
    expect(out).not.toContain('</script>')
  })
})
