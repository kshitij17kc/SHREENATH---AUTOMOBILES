import type { Metadata } from 'next'

import { Footer } from '@/components/layout/Footer'
import { Logo } from '@/components/layout/Logo'
import { NotFoundContent } from '@/components/page/NotFoundContent'
import { Container } from '@/components/ui/Container'
import { getServices, getSiteSettings } from '@/lib/queries'

import { fontVariables } from './fonts'

import './(frontend)/globals.css'

export const metadata: Metadata = {
  title: 'Page not found | Shreenath Automobiles',
  description:
    'The page you were looking for does not exist. Find our services, accident repair help and contact details.',
  // This page renders its own <html>, so the app's icon files are not added automatically.
  icons: { icon: { url: '/brand/logo-mark.svg', type: 'image/svg+xml' } },
}

/**
 * 404 for URLs that match no route. The app has two root layouts (site + admin),
 * so this file renders its own <html> with the site's fonts, styles and footer.
 */
export default async function GlobalNotFound() {
  const [settings, services] = await Promise.all([getSiteSettings(), getServices()])
  return (
    <html lang="en-IN" className={fontVariables} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <header className="border-b border-steel bg-carbon">
          <Container className="flex h-[72px] items-center">
            <Logo
              name={settings.businessName}
              locality={`${settings.address.locality}, ${settings.address.city}`}
            />
          </Container>
        </header>
        <main>
          <NotFoundContent phone={settings.phonePrimary} />
        </main>
        <Footer
          settings={settings}
          services={services.map(({ id, title, slug }) => ({ id, title, slug }))}
        />
      </body>
    </html>
  )
}
