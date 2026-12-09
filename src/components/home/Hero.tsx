import { ArrowRight, MapPin, Phone, Truck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import type { SiteSetting } from '@/payload-types'
import { pickupInfo } from '@/lib/pickup'
import { telHref } from '@/lib/site'

/**
 * Full-screen cinematic hero: car emerging from darkness under an electric rim
 * light, one light sweep on load, oversized two-line headline.
 */
export function Hero({ settings }: { settings: SiteSetting }) {
  const { address } = settings
  const pickup = pickupInfo(settings)
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[calc(100svh-72px)] items-center overflow-hidden bg-carbon"
    >
      <div aria-hidden="true" className="texture-grid absolute inset-0 -z-20 opacity-60" />

      {/* Car + light, bleeding off the right edge */}
      <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-full lg:w-[80%]">
        <Image
          src="/images/hero-car.svg"
          alt=""
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1024px) 80vw, 100vw"
          className="object-cover object-[72%_62%] opacity-45 sm:opacity-60 lg:opacity-100"
        />
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="animate-sweep absolute inset-y-[22%] left-0 w-1/4 bg-[linear-gradient(90deg,transparent,rgb(156_194_255/0.22),transparent)] blur-md motion-reduce:hidden" />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-carbon)_0%,rgb(10_12_16/0.88)_32%,transparent_68%)]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-[linear-gradient(0deg,var(--color-carbon),transparent)]" />
        <div className="absolute inset-x-0 top-0 h-32 bg-[linear-gradient(180deg,var(--color-carbon),transparent)]" />
      </div>

      <Container className="py-20 sm:py-28">
        <p className="label inline-flex items-center gap-3 text-mist">
          <span
            aria-hidden="true"
            className="h-0.5 w-8 rounded-full bg-electric shadow-glow-soft"
          />
          {settings.businessName} · {address.city}
        </p>

        <h1 id="hero-title" className="animate-rise mt-8 text-display uppercase">
          <span className="block md:whitespace-nowrap">Your car deserves</span>
          <span className="block md:whitespace-nowrap">the best care.</span>
        </h1>

        <p className="mt-8 max-w-xl text-body text-mist">
          Reliable Multibrand Car Service, Repairs &amp; Maintenance in {address.city}. Quality
          workmanship, honest service and customer satisfaction, every time.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="#booking" className={buttonClasses({ size: 'lg' })}>
            Book Your Service
            <ArrowRight
              className="size-4 transition-transform group-hover/btn:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <Link href="#services" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
            Explore Our Services
          </Link>
          <a
            href={telHref(settings.phonePrimary)}
            className={buttonClasses({ variant: 'ghost', size: 'lg' })}
          >
            <Phone className="size-4 text-electric" aria-hidden="true" />
            Call Us Now
          </a>
        </div>

        <div aria-hidden="true" className="electric-line mt-10 max-w-md" />

        {/* Trust microcopy: facts only, no invented numbers */}
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-small text-mist">
          {pickup && (
            <>
              <li className="inline-flex items-center gap-2 font-semibold text-white">
                <Truck className="size-3.5 text-electric" aria-hidden="true" />
                {pickup.label}
              </li>
              <li aria-hidden="true" className="text-steel">
                /
              </li>
            </>
          )}
          <li>Maruti Suzuki focus</li>
          <li aria-hidden="true" className="text-steel">
            /
          </li>
          <li>All car brands welcome</li>
          <li aria-hidden="true" className="text-steel">
            /
          </li>
          <li className="inline-flex items-center gap-2">
            <MapPin className="size-3.5 text-electric" aria-hidden="true" />
            {address.locality}, {address.city}
          </li>
        </ul>
      </Container>
    </section>
  )
}
