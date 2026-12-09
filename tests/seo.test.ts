import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
// No database in tests: queries return the seeded fallback content.
delete process.env.DATABASE_URI

const { fallbackServices, fallbackSiteSettings: settings } = await import('@/lib/fallback-content')
const { pageMetadata } = await import('@/lib/seo')
const { buildAutoRepairJsonLd, buildBreadcrumbJsonLd, buildServiceJsonLd, buildWebSiteJsonLd } = await import('@/lib/structured-data')
const { default: sitemap } = await import('@/app/sitemap')
const { default: robots } = await import('@/app/robots')

describe('page metadata', () => {
  it('builds the exact homepage title and a canonical URL', () => {
    const m = pageMetadata({ settings, title: 'Shreenath Automobiles | Multibrand Car Workshop in Ratu Road, Ranchi', absolute: true, description: 'x', path: '/' })
    expect(m.title).toEqual({ absolute: 'Shreenath Automobiles | Multibrand Car Workshop in Ratu Road, Ranchi' })
    expect(m.alternates?.canonical).toBe('/')
  })

  it('brands inner page titles in Open Graph', () => {
    const m = pageMetadata({ settings, title: 'Denting & Painting in Ranchi', description: 'x', path: '/services/denting-and-painting' })
    expect(m.openGraph).toMatchObject({ title: 'Denting & Painting in Ranchi | Shreenath Automobiles', url: 'http://localhost:3000/services/denting-and-painting' })
  })

  it('has a homepage description that mentions the brand, area and focus', () => {
    const d = settings.defaultMetaDescription ?? ''
    for (const word of ['Shreenath Automobiles', 'Ratu Road', 'Ranchi', 'Maruti Suzuki', 'multibrand']) expect(d).toContain(word)
  })
})

describe('structured data', () => {
  it('AutoRepair contains only real data and the Business Profile in sameAs', () => {
    const ld = buildAutoRepairJsonLd(settings)
    expect(ld.sameAs).toContain('https://www.google.com/search?kgmid=/g/11z1wlbzyr')
    expect(ld).not.toHaveProperty('aggregateRating')
    expect(ld).not.toHaveProperty('review')
    expect(ld).not.toHaveProperty('openingHoursSpecification') // hours not set yet
    expect(ld).not.toHaveProperty('geo') // coordinates not set yet
  })

  it('WebSite, BreadcrumbList and Service link back to the business', () => {
    expect(buildWebSiteJsonLd(settings)).toMatchObject({ '@type': 'WebSite', name: 'Shreenath Automobiles', publisher: { '@id': 'http://localhost:3000/#business' } })
    const crumbs = buildBreadcrumbJsonLd(settings, [{ name: 'Services', path: '/services' }]) as { itemListElement: { position: number; item: string }[] }
    expect(crumbs.itemListElement.map((c) => c.item)).toEqual(['http://localhost:3000/', 'http://localhost:3000/services'])
    const service = buildServiceJsonLd(settings, fallbackServices[3])
    expect(service).toMatchObject({ '@type': 'Service', name: 'Denting & Painting in Ranchi', provider: { '@id': 'http://localhost:3000/#business' } })
  })
})

describe('sitemap and robots', () => {
  it('lists every page and service, but not the styleguide or admin', async () => {
    const urls = (await sitemap()).map((e) => e.url)
    for (const p of ['/about', '/services', '/accident-repair', '/gallery', '/contact', '/book', '/privacy-policy', '/terms']) {
      expect(urls).toContain(`http://localhost:3000${p}`)
    }
    expect(urls.filter((u) => u.includes('/services/'))).toHaveLength(12)
    expect(urls.some((u) => u.includes('styleguide') || u.includes('/admin'))).toBe(false)
  })

  it('disallows /admin and /api and points to the sitemap', async () => {
    const r = await robots()
    expect(r.rules).toEqual([{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }])
    expect(r.sitemap).toBe('http://localhost:3000/sitemap.xml')
  })
})
