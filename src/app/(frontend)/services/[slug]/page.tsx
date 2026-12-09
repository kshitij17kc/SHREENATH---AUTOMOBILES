import { ArrowRight, Check } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { BookServiceLink } from '@/components/home/BookServiceLink'
import { ServiceIcon } from '@/components/icons/ServiceIcon'
import { CtaArrow, CtaBand } from '@/components/page/CtaBand'
import { Faq } from '@/components/page/Faq'
import { JsonLd } from '@/components/page/JsonLd'
import { PageHero } from '@/components/page/PageHero'
import { buttonClasses } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'
import { serviceImage } from '@/lib/placeholders'
import { getServices, getSiteSettings } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { serviceFaq } from '@/lib/service-faq'
import { serviceWhatsappMessage, whatsappHref } from '@/lib/site'
import { buildServiceJsonLd } from '@/lib/structured-data'

type Props = { params: Promise<{ slug: string }> }

const getService = cache(async (slug: string) => (await getServices()).find((s) => s.slug === slug) ?? null)

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [settings, service] = await Promise.all([getSiteSettings(), getService(slug)])
  if (!service) return {}
  const city = settings.address.city
  return pageMetadata({
    settings,
    title: service.seo?.metaTitle || `${service.title} in ${city}`,
    description:
      service.seo?.metaDescription ||
      `${service.title} at ${settings.businessName}, ${settings.address.locality}, ${city}. ${service.shortDescription}`,
    path: `/services/${service.slug}`,
  })
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const [settings, services, service] = await Promise.all([getSiteSettings(), getServices(), getService(slug)])
  if (!service) notFound()

  const city = settings.address.city
  const paragraphs = service.longDescription.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  const included = (service.highlights?.length ? service.highlights : (service.includedItems ?? [])).map((h) => h.text)
  const idx = services.findIndex((s) => s.slug === service.slug)
  const related = [1, 2, 3].map((k) => services[(idx + k) % services.length]).filter((s) => s && s.slug !== service.slug)

  return (
    <>
      <JsonLd data={buildServiceJsonLd(settings, service)} />
      <PageHero
        settings={settings}
        crumbs={[
          { name: 'Services', path: '/services' },
          { name: service.title, path: `/services/${service.slug}` },
        ]}
        eyebrow={`${settings.businessName} · ${settings.address.locality}`}
        title={
          <>
            {service.title} <span className="text-mist">in {city}</span>
          </>
        }
        intro={<p>{service.shortDescription}</p>}
        image={serviceImage(service)}
        actions={
          <>
            <BookServiceLink serviceSlug={service.slug} className={buttonClasses({ size: 'lg' })} aria-label={`Book ${service.title}`}>
              Book this service
              <CtaArrow />
            </BookServiceLink>
            <a
              href={whatsappHref(settings.whatsappNumber, serviceWhatsappMessage(settings.businessName, service.title))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-white underline decoration-steel underline-offset-[6px] hover:decoration-white"
            >
              Ask on WhatsApp <span aria-hidden="true">→</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </>
        }
      />

      <Section tone="carbon" className="pt-14 sm:pt-16 lg:pt-20" containerClassName="grid gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-7">
          <h2 className="text-title">About this service</h2>
          <div className="mt-8 flex flex-col gap-5">
            {paragraphs.map((p) => (
              <p key={p.slice(0, 40)} className="text-body text-mist">
                {p}
              </p>
            ))}
          </div>
        </div>
        {included.length > 0 && (
          <aside aria-labelledby="included-title" className="self-start rounded-2xl border border-steel bg-graphite p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-3">
              <ServiceIcon name={service.icon} className="size-6 text-electric" strokeWidth={1.75} />
              <h2 id="included-title" className="text-body leading-tight">
                What&rsquo;s included
              </h2>
            </div>
            <ul className="mt-6 flex flex-col gap-4">
              {included.map((item) => (
                <li key={item} className="flex gap-3 text-body text-white">
                  <Check className="mt-1 size-4 shrink-0 text-electric" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-steel pt-5 text-small text-muted">
              The exact work depends on your car. We inspect first and explain before starting.
            </p>
          </aside>
        )}
      </Section>

      <Faq items={serviceFaq(service.title, service.slug, city)} />

      {related.length > 0 && (
        <Section tone="carbon" className="py-16 sm:py-20 lg:py-24">
          <h2 className="label text-muted">Related services</h2>
          <ul className="mt-6 border-t border-steel">
            {related.map((r) => (
              <li key={r.slug} className="border-b border-steel">
                <Link
                  href={`/services/${r.slug}`}
                  className="group flex min-h-16 items-center gap-4 py-4 text-[1.125rem] font-semibold text-mist transition-colors hover:text-white"
                >
                  <ServiceIcon name={r.icon} className="size-5 shrink-0 text-electric" strokeWidth={1.75} />
                  <span className="flex-1">{r.title}</span>
                  <ArrowRight className="size-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-white" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <CtaBand
        settings={settings}
        title={`Book ${service.title.toLowerCase()} in ${city}`}
        text="Send a request in a minute. The workshop calls you to confirm the slot."
        action={
          <BookServiceLink serviceSlug={service.slug} className={buttonClasses({ size: 'lg' })} aria-label={`Book ${service.title}`}>
            Book this service
            <CtaArrow />
          </BookServiceLink>
        }
      />
    </>
  )
}
