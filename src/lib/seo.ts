import type { Metadata } from 'next'

import type { SiteSetting } from '@/payload-types'

import { resolveSiteUrl } from './site'

type PageMetaInput = {
  settings: SiteSetting
  /** Page title. Joined with the brand by the layout template unless `absolute` is set. */
  title: string
  description: string
  /** Path starting with "/", used for the canonical URL. */
  path: string
  absolute?: boolean
  noindex?: boolean
}

/**
 * Unique title, description, canonical URL (from the production domain in
 * Site Settings / NEXT_PUBLIC_SITE_URL), Open Graph and Twitter card per page.
 * OG images come from the opengraph-image file convention.
 */
export function pageMetadata({ settings, title, description, path, absolute, noindex }: PageMetaInput): Metadata {
  const base = resolveSiteUrl(settings.siteUrl)
  const url = `${base}${path === '/' ? '' : path}` || base
  const fullTitle = absolute ? title : `${title} | ${settings.businessName}`
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: settings.businessName,
      url,
      title: fullTitle,
      description,
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}
