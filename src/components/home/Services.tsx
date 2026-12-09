import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { serviceImage } from '@/lib/placeholders'
import type { Service, SiteSetting } from '@/payload-types'
import { serviceWhatsappMessage, whatsappHref } from '@/lib/site'

import { ServiceSelector, type SelectorService } from './ServiceSelector'

/** First paragraph of the long description, cut at a sentence boundary (~2–3 lines). */
export function previewText(s: Service, max = 230): string {
  const para = (s.longDescription || s.shortDescription).split(/\n\s*\n/)[0].trim()
  if (para.length <= max) return para
  const sentences = para.match(/[^.!?]+[.!?]+/g) ?? [para]
  let out = ''
  for (const sentence of sentences) {
    if ((out + sentence).length > max) break
    out += sentence
  }
  return (out || s.shortDescription).trim()
}

export function Services({ services, settings }: { services: Service[]; settings: SiteSetting }) {
  const items: SelectorService[] = services.map((s) => ({
    slug: s.slug,
    title: s.title,
    icon: s.icon,
    description: previewText(s),
    included: (s.includedItems ?? []).map((i) => i.text).slice(0, 3),
    image: serviceImage(s),
    whatsappHref: whatsappHref(settings.whatsappNumber, serviceWhatsappMessage(settings.businessName, s.title)),
  }))

  return (
    <Section id="services" tone="carbon" texture="grid" aria-labelledby="services-title">
      <div className="mb-14 flex flex-col gap-6 sm:mb-20 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading
          id="services-title"
          eyebrow="Our services"
          title="Complete Car Care Under One Roof"
          intro="From routine servicing to accident repair, every job is done carefully and explained clearly."
          spacing=""
        />
        <Link
          href="/services"
          className="group inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-small font-semibold text-white underline decoration-steel underline-offset-[6px] hover:decoration-white lg:self-end"
        >
          View all services
          <ArrowRight className="size-4 text-electric transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
      {items.length > 0 && <ServiceSelector services={items} />}
    </Section>
  )
}
