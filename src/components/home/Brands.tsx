import Image from 'next/image'

import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import { DEALER_DISCLAIMER } from '@/lib/constants'
import { imageFrom } from '@/lib/media'
import type { Brand } from '@/payload-types'

/** Text tiles unless a logo is uploaded in admin. Featured brand gets a wide tile. */
export function Brands({ brands }: { brands: Brand[] }) {
  return (
    <Section id="brands" tone="carbon" aria-labelledby="brands-title" className="py-20 sm:py-24 lg:py-28">
      <SectionHeading
        id="brands-title"
        eyebrow="Brands we service"
        title="Every make. One standard."
        spacing="mb-10 sm:mb-14"
      />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {brands.map((b) => {
          const logo = imageFrom(b.logo, { size: 'thumbnail', alt: `${b.name} logo` })
          return (
            <li
              key={b.id}
              className={cn(
                'reveal relative flex min-h-24 items-center justify-center overflow-hidden rounded-(--radius-card) border border-steel bg-graphite px-4 text-center',
                b.featured && 'col-span-2 border-electric/50 shadow-glow-soft',
              )}
            >
              {logo ? (
                <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} className="max-h-10 w-auto object-contain" />
              ) : (
                <span className="font-display font-wide text-small font-extrabold tracking-wide text-white uppercase">{b.name}</span>
              )}
              {b.featured && (
                <span className="label absolute top-2.5 left-3.5 text-mist">Main focus</span>
              )}
            </li>
          )
        })}
        <li className="flex min-h-24 items-center justify-center rounded-(--radius-card) border border-dashed border-steel px-4 text-center text-small text-mist">
          …and more
        </li>
      </ul>
      <p className="mt-8 text-small text-muted">{DEALER_DISCLAIMER}</p>
    </Section>
  )
}
