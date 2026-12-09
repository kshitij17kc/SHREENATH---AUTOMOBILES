import type { Metadata } from 'next'

import { Contact } from '@/components/home/Contact'
import { PageHero } from '@/components/page/PageHero'
import { getSiteSettings } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { formatPhone } from '@/lib/site'
import { turnstileEnabled } from '@/lib/turnstile'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const { city, locality } = settings.address
  return pageMetadata({
    settings,
    title: `Contact Us: Address, Phone & Directions, ${locality}, ${city}`,
    description: `Contact ${settings.businessName}: ${settings.address.streetAddress}, ${locality}, ${city}. Call ${formatPhone(settings.phonePrimary)}, WhatsApp or email us, and get directions.`,
    path: '/contact',
  })
}

export default async function ContactPage() {
  const settings = await getSiteSettings()
  const turnstileSiteKey = turnstileEnabled() ? (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY as string) : null
  return (
    <>
      <PageHero
        settings={settings}
        crumbs={[{ name: 'Contact', path: '/contact' }]}
        eyebrow="Contact"
        title={
          <>
            Contact {settings.businessName}
          </>
        }
        intro={
          <p>
            Opposite Minakshi Cinema, Rani Sati Mandir Lane, {settings.address.locality}, {settings.address.city}. Call, WhatsApp or send a
            message.
          </p>
        }
      />
      <Contact settings={settings} turnstileSiteKey={turnstileSiteKey} showHeading={false} />
    </>
  )
}
