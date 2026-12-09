import { Phone } from 'lucide-react'

import { WhatsAppIcon } from '@/components/icons/BrandIcons'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { Brand, Service, SiteSetting } from '@/payload-types'
import { pickupEnabled } from '@/lib/pickup'
import { formatPhone, telHref, whatsappHref } from '@/lib/site'

import { BookingForm } from './BookingForm'

export function Booking({
  settings,
  services,
  brands,
  turnstileSiteKey,
  showHeading = true,
}: {
  settings: SiteSetting
  services: Service[]
  brands: Brand[]
  turnstileSiteKey: string | null
  showHeading?: boolean
}) {
  return (
    <Section
      id="booking"
      tone="paper"
      className={showHeading ? undefined : 'pt-14 sm:pt-16 lg:pt-20'}
      aria-labelledby={showHeading ? 'booking-title' : undefined}
      aria-label={showHeading ? undefined : 'Booking form'}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        {showHeading && (
          <SectionHeading
            id="booking-title"
            tone="light"
            eyebrow="Book a service"
            title="Request your service slot."
            intro="Fill in the details and watch your job card build itself. The workshop calls you to confirm."
            spacing=""
          />
        )}
        <p
          className={`text-small text-ink-muted lg:max-w-xs lg:pb-2 lg:text-right ${showHeading ? '' : 'lg:ml-auto'}`}
        >
          Prefer to talk?{' '}
          <a
            href={telHref(settings.phonePrimary)}
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline underline-offset-4"
          >
            <Phone className="size-3.5" aria-hidden="true" />
            {formatPhone(settings.phonePrimary)}
          </a>{' '}
          or{' '}
          <a
            href={whatsappHref(settings.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline underline-offset-4"
          >
            <WhatsAppIcon className="size-3.5" />
            WhatsApp
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </p>
      </div>
      <div className={showHeading ? 'mt-12 sm:mt-16' : 'mt-8'}>
        <BookingForm
          services={services.map(({ slug, title, refCode }) => ({ slug, title, refCode }))}
          brandNames={brands.map((b) => b.name)}
          businessName={settings.businessName}
          whatsappNumber={settings.whatsappNumber}
          turnstileSiteKey={turnstileSiteKey}
          pickupEnabled={pickupEnabled(settings)}
          city={settings.address.city}
        />
      </div>
    </Section>
  )
}
