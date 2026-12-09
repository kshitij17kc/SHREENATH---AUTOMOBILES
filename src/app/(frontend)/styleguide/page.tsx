/**
 * /styleguide: the "Carbon Motorsport" design system rendered inside the real layout.
 * Internal reference only: noindex, and excluded from the sitemap (Stage 3).
 */
import { ArrowRight, ArrowUpRight, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'

import { WhatsAppIcon } from '@/components/icons/BrandIcons'
import { ServiceIcon } from '@/components/icons/ServiceIcon'
import { Badge, RefCode } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { contrastRatio, paletteChecks, wcagLevel } from '@/lib/contrast'
import { readColorTokens } from '@/lib/design-tokens'
import { getServices, getSiteSettings } from '@/lib/queries'
import { formatPhone, serviceWhatsappMessage, telHref, whatsappHref } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Styleguide',
  robots: { index: false, follow: false },
}

export default async function StyleguidePage() {
  const [settings, services] = await Promise.all([getSiteSettings(), getServices()])
  const sample = services.slice(0, 3)

  // Palette + contrast computed live from globals.css tokens.
  const t = readColorTokens()
  const swatches = [
    { name: 'Carbon', hex: t.carbon, use: 'Page background' },
    { name: 'Graphite', hex: t.graphite, use: 'Cards, raised surfaces' },
    { name: 'Graphite hover', hex: t['graphite-hover'], use: 'Card hover' },
    { name: 'Steel line', hex: t.steel, use: '1px borders, dividers' },
    { name: 'Mist', hex: t.mist, use: 'Body text on dark' },
    { name: 'Muted', hex: t.muted, use: 'Secondary text' },
    { name: 'Electric', hex: t.electric, use: 'Buttons, icons, focus, glows' },
    { name: 'Paper', hex: t.paper, use: 'Booking + contact sections' },
  ]
  const pairs = paletteChecks(t).map((c) => {
    const ratio = contrastRatio(c.fg, c.bg)
    return { ...c, ratio: ratio.toFixed(2), level: wcagLevel(ratio) }
  })

  return (
    <>
      {/* ═══ HERO ═══ */}
      <section className="relative isolate flex min-h-[calc(100svh-72px)] items-center overflow-hidden bg-carbon">
        <div aria-hidden="true" className="texture-grid absolute inset-0 -z-20 opacity-60" />
        {/* Car emerging from darkness, bleeding off the right edge */}
        <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-full lg:w-[78%]">
          <Image
            src="/images/hero-car.svg"
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 78vw, 100vw"
            className="object-cover object-[70%_60%] opacity-55 lg:opacity-100"
          />
          {/* Light sweep across the paint (once, on load) */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="animate-sweep absolute inset-y-[25%] left-0 w-1/4 bg-[linear-gradient(90deg,transparent,rgb(156_194_255/0.22),transparent)] blur-md motion-reduce:hidden" />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-carbon)_0%,rgb(10_12_16/0.85)_30%,transparent_65%)]" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(0deg,var(--color-carbon),transparent)]" />
        </div>

        <Container className="py-20 sm:py-28">
          <div>
            <p className="label inline-flex items-center gap-3 text-mist">
              <span aria-hidden="true" className="h-0.5 w-8 rounded-full bg-electric shadow-glow-soft" />
              {settings.businessName} · {settings.address.locality}, {settings.address.city}
            </p>
            {/* Two lines from tablet up; may wrap further on small phones */}
            <h1 className="animate-rise mt-8 text-display uppercase md:max-w-none">
              <span className="block md:whitespace-nowrap">Your car deserves</span>
              <span className="block md:whitespace-nowrap">the best care.</span>
            </h1>
            <p className="mt-8 max-w-xl text-body text-mist">
              Reliable multibrand car service, repairs and maintenance in Ranchi. Quality workmanship, honest service and
              customer satisfaction, every time.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/#booking" size="lg">
                Book Your Service
                <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/#services" variant="secondary" size="lg">
                Explore Our Services
              </ButtonLink>
              <ButtonLink href={telHref(settings.phonePrimary)} variant="ghost" size="lg">
                <Phone className="size-4 text-electric" aria-hidden="true" />
                {formatPhone(settings.phonePrimary)}
              </ButtonLink>
            </div>
            <div aria-hidden="true" className="electric-line mt-10 max-w-md" />
            <p className="mt-5 text-small text-muted">Maruti Suzuki specialists · All car brands welcome · {settings.address.locality}, {settings.address.city}</p>
          </div>
        </Container>
        <Badge className="absolute top-6 right-5 sm:right-8">Styleguide</Badge>
      </section>

      {/* ═══ ASYMMETRIC SPLIT: text left, image bleeding off the right ═══ */}
      <Section tone="carbon" texture="carbon" containerClassName="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeading
            eyebrow="About the workshop"
            title="More than a workshop. A promise of trust."
            spacing="mb-8 sm:mb-10"
          />
          <p className="text-body text-mist">
            A multibrand four-wheeler workshop on {settings.address.locality}, {settings.address.city}. Maruti Suzuki is our main
            focus, and every other brand is welcome.
          </p>
          <p className="mt-4 text-body text-muted">
            Layout reference for the asymmetric, edge-bleeding image pattern.
          </p>
        </div>
        <div className="relative lg:col-span-7 lg:-mr-[max(2rem,calc((100vw-1320px)/2+2rem))]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-l-(--radius-card) border border-r-0 border-steel max-lg:rounded-(--radius-card) max-lg:border-r">
            <Image
              src="/images/workshop-bay.svg"
              alt="Placeholder for a photo of technicians working in a service bay"
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover"
            />
          </div>
          <div aria-hidden="true" className="electric-line absolute -bottom-px left-0 w-1/2" />
        </div>
      </Section>

      {/* ═══ SERVICE JOB CARDS ═══ */}
      <Section tone="carbon" className="pt-0 sm:pt-0 lg:pt-0">
        <SectionHeading
          eyebrow="Services"
          title="Job cards, live from Payload"
          intro="Graphite cards with a faint ref number. Hover for the electric top-edge glow."
        />
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sample.map((s) => (
            <Card key={s.id} as="li" interactive className="flex min-h-[340px] flex-col">
              {/* Large faint ref number */}
              <span
                aria-hidden="true"
                className="font-display font-wide pointer-events-none absolute -right-2 -bottom-6 -z-10 text-[8rem] leading-none font-extrabold text-white/[0.04] select-none"
              >
                {s.refCode.replace('SA-', '')}
              </span>
              <div className="flex items-start justify-between">
                <span className="inline-flex size-12 items-center justify-center rounded-(--radius-btn) border border-steel bg-carbon text-electric">
                  <ServiceIcon name={s.icon} className="size-6" />
                </span>
                <RefCode code={s.refCode} />
              </div>
              <h3 className="mt-8 text-body leading-tight">{s.title}</h3>
              <p className="mt-3 flex-1 text-small text-mist">{s.shortDescription}</p>
              <div className="mt-8 flex flex-wrap gap-2">
                <ButtonLink href="/#booking" size="md">
                  Book This Service
                </ButtonLink>
                <ButtonLink
                  href={whatsappHref(settings.whatsappNumber, serviceWhatsappMessage(settings.businessName, s.title))}
                  variant="secondary"
                  external
                  aria-label={`Ask about ${s.title} on WhatsApp (opens in a new tab)`}
                >
                  <WhatsAppIcon className="size-4" />
                  WhatsApp
                </ButtonLink>
              </div>
            </Card>
          ))}
        </ul>
      </Section>

      {/* ═══ PALETTE + CONTRAST ═══ */}
      <Section tone="graphite" texture="grid">
        <SectionHeading
          eyebrow="Colour"
          title="Carbon, graphite, steel. One electric accent."
          intro="Electric blue appears only on buttons, icons, active states, focus rings and glows. Ratios are calculated live from the tokens in globals.css."
        />
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {swatches.map((s) => (
            <li key={s.name} className="overflow-hidden rounded-(--radius-card) border border-steel bg-carbon">
              <div className="h-20 border-b border-steel" style={{ background: s.hex }} />
              <div className="p-4">
                <p className="text-small font-semibold text-white">{s.name}</p>
                <p className="tabular text-small text-muted">
                  {s.hex.toUpperCase()} · {s.use}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pairs.map((p) => (
            <li
              key={p.label}
              className="flex min-h-16 items-center justify-between gap-4 rounded-(--radius-btn) border border-steel px-4 py-3"
              style={{ background: p.bg, color: p.minimum === 3 ? (p.bg === t.paper || p.bg === '#ffffff' ? t.ink : '#ffffff') : p.fg }}
            >
              <span className="flex items-center gap-2 text-small font-semibold">
                {p.minimum === 3 && <span aria-hidden="true" className="size-3 rounded-full" style={{ background: p.fg }} />}
                {p.label}
              </span>
              <span className="tabular shrink-0 text-small font-bold">
                {p.ratio}:1 {p.level}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* ═══ TYPOGRAPHY + BUTTONS ═══ */}
      <Section tone="carbon" texture="carbon" containerClassName="grid gap-6 lg:grid-cols-2">
        <Card>
          <p className="label text-muted">Saira 800 · width 125</p>
          <p className="font-display font-wide mt-4 text-display leading-none font-extrabold text-white uppercase">Aa 96</p>
          <div aria-hidden="true" className="steel-rule my-8" />
          <p className="label text-muted">Section title</p>
          <p className="font-display font-wide mt-3 text-title font-extrabold text-white">Precision care</p>
        </Card>
        <Card className="flex flex-col">
          <p className="label text-muted">Inter · 17px / 1.6</p>
          <p className="mt-4 text-body text-mist">
            Body copy is set in Inter at 17px for comfortable reading on phones, in mist on carbon at 9.2:1.
          </p>
          <p className="mt-3 text-small text-muted">Secondary text and 13px labels.</p>
          <div aria-hidden="true" className="steel-rule my-8" />
          <p className="font-display font-wide text-body font-extrabold text-white">{settings.tagline}</p>
          {settings.taglineHindi && (
            <p lang="hi" className="font-deva text-body text-mist">
              {settings.taglineHindi}
            </p>
          )}
          <div aria-hidden="true" className="steel-rule my-8" />
          <div className="mt-auto flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button disabled>Disabled</Button>
            <Badge tone="electric">Active</Badge>
          </div>
        </Card>
      </Section>

      {/* ═══ LIGHT RHYTHM SECTION (booking / contact style) ═══ */}
      <Section tone="paper" containerClassName="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading
            tone="light"
            eyebrow="Booking"
            title="Light sections for forms."
            intro="Booking and contact switch to off-white with carbon text to give the page rhythm."
            spacing="mb-8"
          />
          <ButtonLink href={whatsappHref(settings.whatsappNumber)} variant="whatsapp" external>
            <WhatsAppIcon className="size-4" />
            WhatsApp instead
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
        <Card tone="light" className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
          <Field id="demo-name" label="Your name" required>
            {(a) => <Input {...a} placeholder="e.g. Rahul Kumar" />}
          </Field>
          <Field id="demo-mobile" label="Mobile number" required error="Enter a valid 10-digit Indian mobile number.">
            {(a) => <Input {...a} inputMode="numeric" defaultValue="12345" />}
          </Field>
          <Field id="demo-service" label="Service" required>
            {(a) => (
              <Select {...a} defaultValue="">
                <option value="" disabled>
                  Choose a service
                </option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field id="demo-reg" label="Registration number" hint="e.g. JH01AB1234">
            {(a) => <Input {...a} />}
          </Field>
          <Field id="demo-desc" label="Describe the problem" className="sm:col-span-2">
            {(a) => <Textarea {...a} />}
          </Field>
          <div className="sm:col-span-2">
            <Button size="lg">Preview submit button</Button>
          </div>
        </Card>
      </Section>
    </>
  )
}
