import { Mail, MapPin, Phone, Truck } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import {
  FacebookIcon,
  GoogleIcon,
  InstagramIcon,
  ListingIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from '@/components/icons/BrandIcons'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { DEALER_DISCLAIMER } from '@/lib/constants'
import { BOOK_HREF, LEGAL_NAV, MAIN_NAV } from '@/lib/navigation'
import { pickupInfo } from '@/lib/pickup'
import { addressLines, formatPhone, mailHref, telHref, whatsappHref } from '@/lib/site'
import type { Service, SiteSetting } from '@/payload-types'

import { Logo } from './Logo'
import { OpeningHoursList } from './OpeningHoursList'

type FooterProps = {
  settings: SiteSetting
  services: Pick<Service, 'id' | 'title' | 'slug'>[]
}

function FooterHeading({ children }: { children: ReactNode }) {
  return <h2 className="label mb-5 font-sans text-white">{children}</h2>
}

const linkClass =
  'inline-flex min-h-11 items-center text-small text-mist transition-colors hover:text-white sm:min-h-9'

export function Footer({ settings, services }: FooterProps) {
  const phones = [settings.phonePrimary, settings.phoneSecondary].filter(Boolean) as string[]
  const pickup = pickupInfo(settings)
  const socials = [
    { label: 'Google Business Profile', href: settings.googleBusinessProfileUrl, Icon: GoogleIcon },
    { label: 'Facebook', href: settings.social?.facebook, Icon: FacebookIcon },
    { label: 'Instagram', href: settings.social?.instagram, Icon: InstagramIcon },
    { label: 'YouTube', href: settings.social?.youtube, Icon: YouTubeIcon },
    { label: 'Justdial', href: settings.social?.justdial, Icon: ListingIcon },
  ].filter((s): s is typeof s & { href: string } => Boolean(s.href))
  const year = new Date().getFullYear()

  return (
    <footer className="relative isolate overflow-hidden border-t border-steel bg-carbon text-mist">
      <div
        aria-hidden="true"
        className="texture-grid pointer-events-none absolute inset-0 -z-10 opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-px left-0 h-px w-1/2 bg-[linear-gradient(90deg,var(--color-electric),transparent)] shadow-[0_0_14px_1px_rgb(45_125_255/0.5)]"
      />
      <Container className="relative py-20 sm:py-24">
        <div className="grid gap-14 md:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1fr_1.2fr] lg:gap-10">
          {/* Brand */}
          <div>
            <Logo
              name={settings.businessName}
              locality={`${settings.address.locality}, ${settings.address.city}`}
              size="lg"
            />
            <p className="font-display font-wide mt-8 text-body font-extrabold text-white">
              {settings.tagline}
            </p>
            {settings.taglineHindi && (
              <p lang="hi" className="mt-1 font-deva text-body text-mist">
                {settings.taglineHindi}
              </p>
            )}
            <p className="mt-4 max-w-sm text-small text-muted">{settings.shortDescription}</p>
            <ButtonLink
              href={whatsappHref(settings.whatsappNumber)}
              variant="whatsapp"
              external
              className="mt-8"
            >
              <WhatsAppIcon className="size-4" />
              Chat on WhatsApp
            </ButtonLink>
          </div>

          {/* Quick links */}
          <nav aria-label="Footer">
            <FooterHeading>Quick links</FooterHeading>
            <ul className="flex flex-col">
              {MAIN_NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={BOOK_HREF} className={linkClass}>
                  Book a Service
                </Link>
              </li>
            </ul>
          </nav>

          {/* Services */}
          <nav aria-label="Services">
            <FooterHeading>Services</FooterHeading>
            <ul className="flex flex-col">
              {services.map((s) => (
                <li key={s.id}>
                  <Link href={`/services/${s.slug}`} className={linkClass}>
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <FooterHeading>Contact</FooterHeading>
            <address className="not-italic">
              <p className="flex gap-3 text-small text-mist">
                <MapPin className="mt-0.5 size-4 shrink-0 text-electric" aria-hidden="true" />
                <span>
                  <span className="block font-semibold text-white">{settings.businessName}</span>
                  {addressLines(settings.address).map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              </p>
              <ul className="mt-4 flex flex-col">
                {phones.map((p) => (
                  <li key={p}>
                    <a href={telHref(p)} className={`${linkClass} tabular gap-3`}>
                      <Phone className="size-4 shrink-0 text-electric" aria-hidden="true" />
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={mailHref(settings.email)} className={`${linkClass} gap-3 break-all`}>
                    <Mail className="size-4 shrink-0 text-electric" aria-hidden="true" />
                    {settings.email}
                  </a>
                </li>
              </ul>
            </address>
            {pickup && (
              <p className="mt-4 flex gap-3 text-small text-mist">
                <Truck className="mt-0.5 size-4 shrink-0 text-electric" aria-hidden="true" />
                <span>
                  <span className="block font-semibold text-white">{pickup.label}</span>
                  {pickup.details && <span className="block">{pickup.details}</span>}
                </span>
              </p>
            )}
            {settings.openingHours && settings.openingHours.length > 0 && (
              <div className="mt-6">
                <h3 className="label mb-2 font-sans text-white">Opening hours</h3>
                <OpeningHoursList
                  hours={settings.openingHours}
                  note={settings.hoursNote}
                  className="text-small text-mist"
                />
              </div>
            )}
            {socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Find us online">
                {socials.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${settings.businessName} on ${label}`}
                      className="inline-flex size-11 items-center justify-center rounded-(--radius-btn) border border-steel bg-graphite text-mist transition-colors hover:border-electric hover:text-white"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="steel-rule mt-16" />
        <div className="mt-8 flex flex-col gap-4 text-small text-muted lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} {settings.businessName}, {settings.address.locality}, {settings.address.city}.
            All rights reserved.
          </p>
          <p className="lg:text-center">{DEALER_DISCLAIMER}</p>
          {LEGAL_NAV.length > 0 && (
            <ul className="flex gap-5">
              {LEGAL_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-11 items-center hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </footer>
  )
}
