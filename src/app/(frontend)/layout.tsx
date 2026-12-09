import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { FloatingActions } from '@/components/layout/FloatingActions'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { MotionProvider } from '@/components/providers/MotionProvider'
import { getServices, getSiteSettings } from '@/lib/queries'
import { formatPhone, resolveSiteUrl, telHref, whatsappHref } from '@/lib/site'
import { Analytics } from '@/components/layout/Analytics'
import { JsonLd } from '@/components/page/JsonLd'
import { buildAutoRepairJsonLd, buildWebSiteJsonLd } from '@/lib/structured-data'

import { fontVariables } from '../fonts'

import './globals.css'

/**
 * ISR safety net: admin edits revalidate instantly via afterChange hooks, and
 * pages also refresh every 5 minutes, so content rendered from the fallback
 * (e.g. the database was down during a build) heals on its own.
 */
export const revalidate = 300

export const viewport: Viewport = {
  themeColor: '#0A0C10',
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const description = settings.defaultMetaDescription ?? settings.shortDescription
  return {
    // Canonical and OG URLs come from Site Settings → Production domain, else NEXT_PUBLIC_SITE_URL (localhost for now).
    metadataBase: new URL(resolveSiteUrl(settings.siteUrl)),
    title: {
      default: `${settings.businessName} | Multibrand Car Workshop in Ratu Road, Ranchi`,
      template: `%s | ${settings.businessName}`,
    },
    description,
    applicationName: settings.businessName,
    openGraph: { type: 'website', locale: 'en_IN', siteName: settings.businessName, description },
    twitter: { card: 'summary_large_image' },
    formatDetection: { telephone: false },
    ...(settings.googleSiteVerification ? { verification: { google: settings.googleSiteVerification } } : {}),
  }
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const [settings, services] = await Promise.all([getSiteSettings(), getServices()])

  return (
    <html lang="en-IN" className={fontVariables} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {/* Built only from real Site Settings data; serialised safely. */}
        <JsonLd data={[buildAutoRepairJsonLd(settings), buildWebSiteJsonLd(settings)]} />
        <div id="top" tabIndex={-1} className="outline-none" />
        <a
          href="#main"
          className="sr-only z-[60] rounded-(--radius-btn) bg-electric px-5 py-3 font-semibold text-carbon focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to main content
        </a>
        <MotionProvider>
          <Navbar
            businessName={settings.businessName}
            locality={`${settings.address.locality}, ${settings.address.city}`}
            phoneDisplay={formatPhone(settings.phonePrimary)}
            phoneHref={telHref(settings.phonePrimary)}
          />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer settings={settings} services={services.map(({ id, title, slug }) => ({ id, title, slug }))} />
          {/* Space so the sticky mobile action bar never covers the footer */}
          <div aria-hidden="true" className="h-[calc(4.5rem+env(safe-area-inset-bottom))] bg-carbon md:hidden" />
          <FloatingActions
            whatsappHref={whatsappHref(settings.whatsappNumber)}
            phoneHref={telHref(settings.phonePrimary)}
            businessName={settings.businessName}
          />
        </MotionProvider>
        <Analytics measurementId={settings.analyticsId} />
      </body>
    </html>
  )
}
