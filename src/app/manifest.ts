import type { MetadataRoute } from 'next'

import { getSiteSettings } from '@/lib/queries'

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const settings = await getSiteSettings()
  return {
    name: settings.businessName,
    short_name: 'Shreenath Auto',
    description: settings.defaultMetaDescription ?? settings.shortDescription,
    start_url: '/',
    display: 'standalone',
    background_color: '#0A0C10',
    theme_color: '#0A0C10',
    icons: [
      { src: '/brand/logo-mark.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/logo.png', type: 'image/png', sizes: '512x512', purpose: 'any' },
    ],
  }
}
