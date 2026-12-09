import { Check } from 'lucide-react'
import Image from 'next/image'

import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { ImageData } from '@/lib/media'
import type { SiteSetting } from '@/payload-types'

const POINTS = [
  'A customer-first philosophy: you are told what your car needs, and why.',
  'Skilled repair and maintenance for petrol, diesel and CNG cars.',
  'Quality parts, careful workmanship and transparent pricing.',
  'Maruti Suzuki expertise, alongside Hyundai, Tata, Mahindra, Honda and other brands.',
]

const PLACEHOLDER: ImageData = {
  src: '/images/workshop-bay.svg',
  alt: 'Placeholder illustration of a car in a service bay. A photo of the technicians at work will replace it.',
  width: 1600,
  height: 1200,
}

/** Asymmetric: text left, image bleeding off the right edge of the viewport. */
export function About({ settings, photo }: { settings: SiteSetting; photo: ImageData | null }) {
  const img = photo ?? PLACEHOLDER
  return (
    <Section
      id="about"
      tone="carbon"
      texture="carbon"
      aria-labelledby="about-title"
      containerClassName="grid items-center gap-14 lg:grid-cols-12 lg:gap-16"
    >
      <div className="lg:col-span-5">
        <SectionHeading
          id="about-title"
          eyebrow="About us"
          title={
            <>
              More than a workshop. <span className="text-mist">A promise of trust.</span>
            </>
          }
          spacing="mb-8 sm:mb-10"
        />
        <p className="text-body text-mist">
          {settings.businessName} is a multibrand four-wheeler workshop on {settings.address.locality}, {settings.address.city}.
          From routine servicing to major repairs, every car is handled with the same care and honesty.
        </p>
        <ul className="mt-8 flex flex-col gap-4">
          {POINTS.map((p) => (
            <li key={p} className="flex gap-4 text-body text-mist">
              <span className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-steel bg-graphite">
                <Check className="size-3.5 text-electric" aria-hidden="true" />
              </span>
              {p}
            </li>
          ))}
        </ul>
        <figure className="mt-10 border-l-2 border-electric pl-5">
          <blockquote>
            <p className="font-display font-wide text-body font-extrabold text-white">{settings.tagline}</p>
            {settings.taglineHindi && (
              <p lang="hi" className="mt-1 font-deva text-body text-mist">
                {settings.taglineHindi}
              </p>
            )}
          </blockquote>
        </figure>
      </div>

      <div className="reveal relative lg:col-span-7 lg:-mr-[max(2rem,calc((100vw-1320px)/2+2rem))]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-(--radius-card) border border-steel lg:rounded-r-none lg:border-r-0">
          <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgb(10_12_16/0.35),transparent_40%)]" />
        </div>
        <div aria-hidden="true" className="electric-line absolute -bottom-px left-0 w-1/2" />
      </div>
    </Section>
  )
}
