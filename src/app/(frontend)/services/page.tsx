import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { ServiceIcon } from '@/components/icons/ServiceIcon'
import { CtaArrow, CtaBand } from '@/components/page/CtaBand'
import { PageHero } from '@/components/page/PageHero'
import { buttonClasses } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'
import { BOOK_HREF } from '@/lib/navigation'
import { getServices, getSiteSettings } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const { city, locality } = settings.address
  return pageMetadata({
    settings,
    title: `Car Services in ${city}: Servicing, Repairs, Denting & Painting`,
    description: `All car services at ${settings.businessName}, ${locality}, ${city}: general servicing, engine repair, denting and painting, accident repair, car washing, AC and electrical work. Maruti Suzuki and all brands.`,
    path: '/services',
  })
}

/** Uncluttered index: one row per service linking to its page; one CTA at the end. */
export default async function ServicesPage() {
  const [settings, services] = await Promise.all([getSiteSettings(), getServices()])
  return (
    <>
      <PageHero
        settings={settings}
        crumbs={[{ name: 'Services', path: '/services' }]}
        eyebrow={`${settings.businessName} · ${settings.address.city}`}
        title={
          <>
            Car services <span className="text-mist">in {settings.address.city}</span>
          </>
        }
        intro={
          <p>
            Multibrand car care on {settings.address.locality}, with a Maruti Suzuki focus. Choose a service to see what it includes and
            how booking works.
          </p>
        }
      />

      <Section tone="carbon" texture="grid" className="pt-14 sm:pt-16 lg:pt-20">
        <ul className="border-t border-steel">
          {services.map((s) => (
            <li key={s.id} className="border-b border-steel">
              <Link
                href={`/services/${s.slug}`}
                className="group grid gap-3 py-8 transition-colors sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-8 sm:py-10"
              >
                <span className="inline-flex size-12 items-center justify-center rounded-(--radius-btn) border border-steel bg-graphite text-electric transition-colors group-hover:border-electric/60">
                  <ServiceIcon name={s.icon} className="size-6" strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block font-display font-wide text-body leading-tight font-extrabold text-white">{s.title}</span>
                  <span className="mt-2 block max-w-2xl text-body text-mist">{s.shortDescription}</span>
                </span>
                <span className="inline-flex items-center gap-2 text-small font-semibold text-white">
                  Details
                  <ArrowRight className="size-4 text-electric transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand
        settings={settings}
        title="Not sure what your car needs?"
        text="Describe the problem in the booking form. We inspect the car and explain before any work starts."
        action={
          <Link href={BOOK_HREF} className={buttonClasses({ size: 'lg' })}>
            Book a service
            <CtaArrow />
          </Link>
        }
      />
    </>
  )
}
