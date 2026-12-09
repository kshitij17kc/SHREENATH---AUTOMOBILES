import type { MetadataRoute } from 'next'

import { getServices, getSiteSettings } from '@/lib/queries'
import { resolveSiteUrl } from '@/lib/site'

/** All public pages + one entry per visible service. /styleguide and /admin are excluded. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, services] = await Promise.all([getSiteSettings(), getServices()])
  const base = resolveSiteUrl(settings.siteUrl)

  const pages: { path: string; priority: number; changeFrequency: 'weekly' | 'monthly' | 'yearly' }[] = [
    { path: '/', priority: 1, changeFrequency: 'weekly' },
    { path: '/services', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/book', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/accident-repair', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/gallery', priority: 0.6, changeFrequency: 'weekly' },
    { path: '/privacy-policy', priority: 0.2, changeFrequency: 'yearly' },
    { path: '/terms', priority: 0.2, changeFrequency: 'yearly' },
  ]

  return [
    ...pages.map((p) => ({ url: `${base}${p.path === '/' ? '' : p.path}` || base, priority: p.priority, changeFrequency: p.changeFrequency })),
    ...services.map((s) => ({
      url: `${base}/services/${s.slug}`,
      priority: 0.8,
      changeFrequency: 'monthly' as const,
      // Fallback content has no real timestamp; only send a real one.
      ...(s.updatedAt && !s.updatedAt.startsWith('1970') ? { lastModified: new Date(s.updatedAt) } : {}),
    })),
  ]
}
