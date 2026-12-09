import type { Metadata } from 'next'

import { Booking } from '@/components/home/Booking'
import { PageHero } from '@/components/page/PageHero'
import { getBrands, getServices, getSiteSettings } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { turnstileEnabled } from '@/lib/turnstile'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const { city, locality } = settings.address
  return pageMetadata({
    settings,
    title: `Book a Car Service in ${city}`,
    description: `Request a car service slot at ${settings.businessName}, ${locality}, ${city}. Choose a service, date and time; the workshop calls you to confirm.`,
    path: '/book',
  })
}

export default async function BookPage() {
  const [settings, services, brands] = await Promise.all([getSiteSettings(), getServices(), getBrands()])
  const turnstileSiteKey = turnstileEnabled() ? (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY as string) : null
  return (
    <>
      <PageHero
        settings={settings}
        crumbs={[{ name: 'Book a Service', path: '/book' }]}
        eyebrow="Book a service"
        title={
          <>
            Book a car service <span className="text-mist">in {settings.address.city}</span>
          </>
        }
        intro={<p>Fill in the form and watch your job card build itself. This is a request: the workshop calls you to confirm the slot.</p>}
      />
      <Booking settings={settings} services={services} brands={brands} turnstileSiteKey={turnstileSiteKey} showHeading={false} />
    </>
  )
}
