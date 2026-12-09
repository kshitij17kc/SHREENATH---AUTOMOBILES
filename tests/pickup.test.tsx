import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import type { SiteSetting } from '@/payload-types'

vi.mock('server-only', () => ({}))

const { fallbackServices, fallbackSiteSettings } = await import('@/lib/fallback-content')
const { pickupInfo } = await import('@/lib/pickup')
const { buildAutoRepairJsonLd } = await import('@/lib/structured-data')
const { Hero } = await import('@/components/home/Hero')
const { WhyChooseUs } = await import('@/components/home/WhyChooseUs')
const { Contact } = await import('@/components/home/Contact')
const { Footer } = await import('@/components/layout/Footer')

const on: SiteSetting = { ...fallbackSiteSettings, pickupAvailable: true, pickupDetails: null }
const off: SiteSetting = { ...fallbackSiteSettings, pickupAvailable: false, pickupDetails: 'Within Ranchi city' }
const withDetails: SiteSetting = { ...on, pickupDetails: 'Within Ranchi city.' }

const renders = {
  hero: (s: SiteSetting) => renderToStaticMarkup(createElement(Hero, { settings: s })),
  why: (s: SiteSetting) => renderToStaticMarkup(createElement(WhyChooseUs, { settings: s })),
  contact: (s: SiteSetting) =>
    renderToStaticMarkup(createElement(Contact, { settings: s, turnstileSiteKey: null })),
  footer: (s: SiteSetting) =>
    renderToStaticMarkup(createElement(Footer, { settings: s, services: fallbackServices })),
}

describe('pickup & drop', () => {
  it('is on by default in the seeded settings', () => {
    expect(pickupInfo(fallbackSiteSettings)).not.toBeNull()
  })

  it.each(Object.entries(renders))(
    '%s shows it when switched on and hides it when off',
    (_name, render) => {
      expect(render(on)).toContain('Pickup &amp; Drop')
      const hidden = render(off)
      expect(hidden).not.toContain('Pickup')
      expect(hidden).not.toContain('Within Ranchi city')
    },
  )

  it('never claims "free" or a distance unless the owner writes it', () => {
    for (const render of Object.values(renders)) {
      const html = render(on).toLowerCase()
      expect(html).not.toMatch(/\bfree\b/)
      expect(html).not.toMatch(/\d+\s?km\b/)
    }
  })

  it('shows owner-written details once, with tidy punctuation', () => {
    const html = renders.contact(withDetails)
    expect(html).toContain('Within Ranchi city.')
    expect(html).not.toContain('Within Ranchi city..')
    expect(renders.footer(withDetails)).toContain('Within Ranchi city')
  })

  it('adds a pickup Offer to the JSON-LD only when switched on, with no price', () => {
    const ld = buildAutoRepairJsonLd(on) as {
      makesOffer?: { itemOffered: Record<string, unknown> }[]
    }
    expect(ld.makesOffer).toHaveLength(1)
    expect(ld.makesOffer?.[0].itemOffered).toMatchObject({
      '@type': 'Service',
      name: 'Car pickup and drop',
      provider: { '@id': 'http://localhost:3000/#business' },
    })
    expect(JSON.stringify(ld.makesOffer)).not.toMatch(/price|free/i)
    expect(buildAutoRepairJsonLd(off)).not.toHaveProperty('makesOffer')
  })
})
