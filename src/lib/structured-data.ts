/**
 * JSON-LD built only from real data in Site Settings.
 * Never includes ratings, reviews or invented facts; optional properties
 * (geo, opening hours, PIN code, sameAs links) appear only once they are set.
 */
import type { Service, SiteSetting } from '@/payload-types'

import { pickupInfo } from './pickup'
import { resolveSiteUrl } from './site'

type JsonLd = Record<string, unknown>

/** "9031770186" → "+91-9031770186" (E.164-style for schema.org telephone). */
function schemaPhone(mobile: string): string {
  return `+91-${mobile.replace(/\D/g, '').slice(-10)}`
}

/** Business Profile + social profiles that are actually set, de-duplicated. */
export function sameAsLinks(settings: SiteSetting): string[] {
  const links = [
    settings.googleBusinessProfileUrl,
    settings.social?.facebook,
    settings.social?.instagram,
    settings.social?.youtube,
    settings.social?.justdial,
  ].filter((l): l is string => typeof l === 'string' && l.trim().length > 0)
  return Array.from(new Set(links))
}

export function buildAutoRepairJsonLd(settings: SiteSetting): JsonLd {
  const url = resolveSiteUrl(settings.siteUrl)
  const phones = [settings.phonePrimary, settings.phoneSecondary].filter(Boolean) as string[]
  const a = settings.address

  const address: JsonLd = {
    '@type': 'PostalAddress',
    streetAddress: `${a.streetAddress}, ${a.locality}`,
    addressLocality: a.city,
    addressRegion: a.state,
    addressCountry: 'IN',
  }
  if (a.postalCode) address.postalCode = a.postalCode

  const data: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    '@id': `${url}/#business`,
    name: settings.businessName,
    alternateName: ['Shreenath Auto', 'Shreenath Automobiles Ranchi'],
    url,
    logo: `${url}/logo.png`,
    image: `${url}/og.png`,
    description: settings.defaultMetaDescription ?? settings.shortDescription,
    telephone: phones.map(schemaPhone),
    email: settings.email,
    address,
    areaServed: { '@type': 'City', name: a.city },
  }

  if (typeof settings.latitude === 'number' && typeof settings.longitude === 'number') {
    data.geo = {
      '@type': 'GeoCoordinates',
      latitude: settings.latitude,
      longitude: settings.longitude,
    }
  }

  if (settings.directionsUrl) data.hasMap = settings.directionsUrl

  if (settings.openingHours && settings.openingHours.length > 0) {
    data.openingHoursSpecification = settings.openingHours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    }))
  }

  const sameAs = sameAsLinks(settings)
  if (sameAs.length > 0) data.sameAs = sameAs

  // No price: the cost is not published.
  const pickup = pickupInfo(settings)
  if (pickup) {
    data.makesOffer = [
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Car pickup and drop',
          serviceType: 'Vehicle pickup and drop',
          description: pickup.details ? `${pickup.text} ${pickup.details}.` : pickup.text,
          provider: { '@id': `${url}/#business` },
          areaServed: { '@type': 'City', name: a.city },
        },
      },
    ]
  }

  return data
}

export function buildWebSiteJsonLd(settings: SiteSetting): JsonLd {
  const url = resolveSiteUrl(settings.siteUrl)
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${url}/#website`,
    name: settings.businessName,
    alternateName: ['Shreenath Auto', 'Shreenath Automobiles Ranchi'],
    url,
    inLanguage: 'en-IN',
    publisher: { '@id': `${url}/#business` },
  }
}

export type Crumb = { name: string; path: string }

/** Home is added automatically as the first item. */
export function buildBreadcrumbJsonLd(settings: SiteSetting, crumbs: Crumb[]): JsonLd {
  const url = resolveSiteUrl(settings.siteUrl)
  const all = [{ name: 'Home', path: '/' }, ...crumbs]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${url}${c.path === '/' ? '/' : c.path}`,
    })),
  }
}

export function buildServiceJsonLd(settings: SiteSetting, service: Service): JsonLd {
  const url = resolveSiteUrl(settings.siteUrl)
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}/services/${service.slug}#service`,
    name: `${service.title} in ${settings.address.city}`,
    serviceType: service.title,
    description: service.shortDescription,
    url: `${url}/services/${service.slug}`,
    provider: { '@id': `${url}/#business` },
    areaServed: { '@type': 'City', name: settings.address.city },
  }
}

/** Serialises JSON-LD safely for a <script> tag (no "</script>" breakouts). */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
