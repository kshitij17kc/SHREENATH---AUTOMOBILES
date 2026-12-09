import { Clock, Mail, MapPin, Navigation, Phone, Truck } from 'lucide-react'
import type { ReactNode } from 'react'

import { GoogleIcon, WhatsAppIcon } from '@/components/icons/BrandIcons'
import { OpeningHoursList } from '@/components/layout/OpeningHoursList'
import { ButtonLink } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { SiteSetting } from '@/payload-types'
import { pickupInfo } from '@/lib/pickup'
import {
  addressLines,
  formatAddress,
  formatPhone,
  mailHref,
  telHref,
  whatsappHref,
} from '@/lib/site'

import { EnquiryForm } from './EnquiryForm'

/** Only genuine Google Maps embed URLs are rendered in the iframe. */
function safeMapEmbed(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    return u.protocol === 'https:' &&
      /(^|\.)google\.[a-z.]+$/.test(u.hostname) &&
      u.pathname.startsWith('/maps/embed')
      ? u.toString()
      : null
  } catch {
    return null
  }
}

function Item({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 border-t border-paper-line py-5 first:border-t-0 first:pt-0">
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-(--radius-btn) bg-carbon text-electric">
        {icon}
      </span>
      <div className="min-w-0">
        <h3 className="label text-ink-muted">{title}</h3>
        <div className="mt-1 text-body text-ink">{children}</div>
      </div>
    </li>
  )
}

export function Contact({
  settings,
  turnstileSiteKey,
  showHeading = true,
}: {
  settings: SiteSetting
  turnstileSiteKey: string | null
  showHeading?: boolean
}) {
  const phones = [settings.phonePrimary, settings.phoneSecondary].filter((p): p is string =>
    Boolean(p),
  )
  const embed = safeMapEmbed(settings.mapEmbedUrl)
  const hours = settings.openingHours ?? []
  const pickup = pickupInfo(settings)
  const linkClass =
    'inline-flex min-h-11 items-center font-semibold underline decoration-paper-border underline-offset-4 hover:decoration-ink'

  return (
    <Section
      id="contact"
      tone="paper"
      aria-labelledby={showHeading ? 'contact-title' : undefined}
      aria-label={showHeading ? undefined : 'Contact details'}
      className={showHeading ? 'border-t border-paper-line' : 'pt-14 sm:pt-16 lg:pt-20'}
    >
      {showHeading && (
        <SectionHeading
          id="contact-title"
          tone="light"
          eyebrow="Contact"
          title="Visit, call or message us."
          intro={`${settings.businessName}, ${settings.address.streetAddress}, ${settings.address.locality}, ${settings.address.city}.`}
        />
      )}

      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Details */}
        <div className="rounded-(--radius-card) border border-paper-line bg-white p-6 sm:p-8 lg:col-span-5">
          <ul>
            <Item icon={<MapPin className="size-5" aria-hidden="true" />} title="Address">
              <address className="not-italic">
                <span className="block font-semibold">{settings.businessName}</span>
                {addressLines(settings.address).map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
            </Item>
            <Item icon={<Phone className="size-5" aria-hidden="true" />} title="Call">
              <span className="flex flex-col">
                {phones.map((p) => (
                  <a key={p} href={telHref(p)} className={`${linkClass} tabular`}>
                    {formatPhone(p)}
                  </a>
                ))}
              </span>
            </Item>
            {pickup && (
              <Item icon={<Truck className="size-5" aria-hidden="true" />} title={pickup.title}>
                <p className="font-semibold">{pickup.label}</p>
                <p className="mt-1 text-small text-ink-muted">
                  {pickup.text}
                  {pickup.details && ` ${pickup.details}.`}
                </p>
              </Item>
            )}
            <Item icon={<Mail className="size-5" aria-hidden="true" />} title="Email">
              <a
                href={mailHref(settings.email, 'Enquiry from website')}
                className={`${linkClass} break-all`}
              >
                {settings.email}
              </a>
            </Item>
            <Item icon={<Clock className="size-5" aria-hidden="true" />} title="Opening hours">
              {hours.length > 0 ? (
                <OpeningHoursList
                  hours={hours}
                  note={settings.hoursNote}
                  className="text-small text-ink"
                />
              ) : (
                <p className="text-small text-ink-muted">
                  Opening hours will be listed here soon. Please call before visiting.
                </p>
              )}
            </Item>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3 border-t border-paper-line pt-6">
            <ButtonLink href={whatsappHref(settings.whatsappNumber)} variant="whatsapp" external>
              <WhatsAppIcon className="size-4" />
              WhatsApp
              <span className="sr-only">(opens in a new tab)</span>
            </ButtonLink>
            <ButtonLink href={telHref(settings.phonePrimary)} variant="secondary" tone="light">
              <Phone className="size-4" aria-hidden="true" />
              Call Now
            </ButtonLink>
          </div>
        </div>

        {/* Map */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {embed ? (
            <div className="relative min-h-[22rem] flex-1 overflow-hidden rounded-(--radius-card) border border-paper-line bg-paper-line">
              <iframe
                src={embed}
                title={`Map showing ${settings.businessName}, ${settings.address.locality}, ${settings.address.city}`}
                className="absolute inset-0 size-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          ) : (
            // Styled placeholder until a Google Maps embed URL is set in admin
            <div className="relative isolate flex min-h-[22rem] flex-1 flex-col justify-end overflow-hidden rounded-(--radius-card) bg-carbon p-6 text-mist sm:p-8">
              <div aria-hidden="true" className="texture-grid absolute inset-0 -z-10" />
              <svg
                aria-hidden="true"
                className="absolute inset-0 -z-10 size-full"
                preserveAspectRatio="none"
                viewBox="0 0 800 400"
              >
                <path
                  d="M-20 300 C 180 260, 300 330, 480 250 S 760 150, 830 170"
                  fill="none"
                  stroke="#2a313c"
                  strokeWidth="18"
                />
                <path
                  d="M-20 300 C 180 260, 300 330, 480 250 S 760 150, 830 170"
                  fill="none"
                  stroke="#0a0c10"
                  strokeWidth="1.5"
                  strokeDasharray="10 12"
                />
                <path
                  d="M420 -20 C 440 120, 400 220, 470 420"
                  fill="none"
                  stroke="#2a313c"
                  strokeWidth="12"
                />
                <path d="M120 -20 L 220 420" fill="none" stroke="#1c222b" strokeWidth="8" />
              </svg>
              <span
                aria-hidden="true"
                className="absolute top-[42%] left-[56%] -translate-x-1/2 -translate-y-full"
              >
                <span className="absolute top-full left-1/2 h-3 w-10 -translate-x-1/2 rounded-full bg-electric/40 blur-md" />
                <MapPin className="size-10 fill-electric text-carbon drop-shadow-[0_0_12px_rgb(45_125_255/0.8)]" />
              </span>
              <p className="label text-white">{settings.businessName}</p>
              <p className="mt-1 max-w-md text-small text-mist">
                {formatAddress(settings.address)}
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            {settings.directionsUrl && (
              <ButtonLink href={settings.directionsUrl} external>
                <Navigation className="size-4" aria-hidden="true" />
                Get Directions
                <span className="sr-only">(opens Google Maps in a new tab)</span>
              </ButtonLink>
            )}
            {settings.googleBusinessProfileUrl && (
              <ButtonLink
                href={settings.googleBusinessProfileUrl}
                variant="secondary"
                tone="light"
                external
              >
                <GoogleIcon className="size-4" />
                View on Google
                <span className="sr-only">(opens in a new tab)</span>
              </ButtonLink>
            )}
          </div>
        </div>

        {/* Enquiry form */}
        <div className="grid gap-8 rounded-(--radius-card) border border-paper-line bg-white p-6 sm:p-10 lg:col-span-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h3 className="text-title text-ink">Send a message.</h3>
            <p className="mt-4 text-body text-ink-muted">
              Questions about a repair, a quote or your insurance claim? Write to us and the
              workshop will call or message you back.
            </p>
          </div>
          <div className="lg:col-span-8">
            <EnquiryForm
              businessName={settings.businessName}
              whatsappNumber={settings.whatsappNumber}
              turnstileSiteKey={turnstileSiteKey}
            />
          </div>
        </div>
      </div>
    </Section>
  )
}
