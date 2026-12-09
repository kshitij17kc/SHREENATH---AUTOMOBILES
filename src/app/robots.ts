import type { MetadataRoute } from 'next'

import { getSiteSettings } from '@/lib/queries'
import { resolveSiteUrl } from '@/lib/site'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings()
  const base = resolveSiteUrl(settings.siteUrl)
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
