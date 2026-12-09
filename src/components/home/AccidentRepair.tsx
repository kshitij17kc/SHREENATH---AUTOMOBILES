import { ArrowRight, ClipboardList, FileCheck2, Paintbrush, Phone, ScanSearch, Hammer } from 'lucide-react'

import { WhatsAppIcon } from '@/components/icons/BrandIcons'
import { ButtonLink, buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import type { ImageData } from '@/lib/media'
import type { SiteSetting } from '@/payload-types'
import { telHref, whatsappHref } from '@/lib/site'

import { BeforeAfterSlider } from './BeforeAfterSlider'
import { BookServiceLink } from './BookServiceLink'

const STEPS = [
  { Icon: ScanSearch, title: 'Accidental inspection', text: 'A full check of visible and hidden damage.' },
  { Icon: Hammer, title: 'Bodywork & denting', text: 'Panels straightened, repaired or replaced.' },
  { Icon: Paintbrush, title: 'Painting & restoration', text: 'Colour-matched paint and a clean finish.' },
  { Icon: FileCheck2, title: 'Insurance claim assistance', text: 'Help with documents, surveys and the claim process.' },
  { Icon: ClipboardList, title: 'Repair coordination & updates', text: 'One point of contact and regular progress updates.' },
]

export type BeforeAfterPair = { before: ImageData; after: ImageData; label: string; isPlaceholder: boolean }

export const PLACEHOLDER_PAIR: BeforeAfterPair = {
  before: { src: '/images/repair-before-placeholder.svg', alt: 'Illustration of a dented, scratched car door', width: 1600, height: 1200 },
  after: { src: '/images/repair-after-placeholder.svg', alt: 'Illustration of the same car door repaired and repainted', width: 1600, height: 1200 },
  label: 'Door panel before and after repair (illustration)',
  isPlaceholder: true,
}

/** Asymmetric: support list + CTAs left, before/after slider bleeding off the right. */
export function AccidentRepair({ settings, pair }: { settings: SiteSetting; pair: BeforeAfterPair }) {
  const waMessage = `Hello ${settings.businessName}, my car has been in an accident and I need repair assistance. Please call me back.`
  return (
    <section id="accident-repair" aria-labelledby="accident-title" className="relative isolate overflow-hidden bg-carbon py-24 sm:py-28 lg:py-36">
      <div aria-hidden="true" className="texture-carbon pointer-events-none absolute inset-0 -z-10" />
      {/* Cool rim glow behind the slider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -right-40 -z-10 h-[36rem] w-[48rem] rounded-full bg-[radial-gradient(closest-side,rgb(45_125_255/0.16),transparent)]"
      />
      <Container className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="label inline-flex items-center gap-3 text-mist">
            <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-electric shadow-glow-soft" />
            Accident repair
          </p>
          <h2 id="accident-title" className="mt-6 text-title">
            Accident? <span className="block text-mist">We are here to help.</span>
          </h2>
          <p className="mt-6 text-body text-mist">
            Stay calm. Call or message us and we guide you from inspection to delivery, including your insurance claim.
          </p>

          <ol className="mt-10 flex flex-col">
            {STEPS.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-4 border-t border-steel py-4 last:border-b">
                <Icon className="mt-0.5 size-5 shrink-0 text-electric" aria-hidden="true" />
                <div>
                  <h3 className="text-small font-bold tracking-wide text-white">{title}</h3>
                  <p className="text-small text-mist">{text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap gap-3">
            <BookServiceLink serviceSlug="accident-repair" source="website-accident" className={buttonClasses({ size: 'lg' })}>
              Get Accident Repair Assistance
              <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
            </BookServiceLink>
            <ButtonLink href={whatsappHref(settings.whatsappNumber, waMessage)} variant="whatsapp" size="lg" external>
              <WhatsAppIcon className="size-4" />
              WhatsApp
              <span className="sr-only">(opens in a new tab)</span>
            </ButtonLink>
            <ButtonLink href={telHref(settings.phonePrimary)} variant="ghost" size="lg">
              <Phone className="size-4 text-electric" aria-hidden="true" />
              Call
            </ButtonLink>
          </div>
        </div>

        <figure className="reveal relative lg:col-span-7 lg:-mr-[max(2rem,calc((100vw-1320px)/2+2rem))]">
          <BeforeAfterSlider
            before={pair.before}
            after={pair.after}
            label={pair.label}
            className="lg:rounded-r-none lg:border-r-0"
          />
          <figcaption className="mt-4 text-small text-muted">
            {pair.isPlaceholder
              ? 'Illustration only. Real before/after photos from the workshop will appear here once added.'
              : pair.label}
          </figcaption>
        </figure>
      </Container>
    </section>
  )
}
