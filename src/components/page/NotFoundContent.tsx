import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { buttonClasses } from '@/components/ui/Button'
import { formatPhone, telHref } from '@/lib/site'

const LINKS = [
  { href: '/services', label: 'All services' },
  { href: '/accident-repair', label: 'Accident repair' },
  { href: '/contact', label: 'Contact and directions' },
]

/** Shared 404 body: one clear way home, a few helpful links, the phone number. */
export function NotFoundContent({ phone }: { phone: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-carbon">
      <div aria-hidden="true" className="texture-grid absolute inset-0 -z-10" />
      <span
        aria-hidden="true"
        className="font-display font-wide pointer-events-none absolute -right-6 bottom-0 -z-10 text-[16rem] leading-none font-extrabold text-white/[0.03] select-none sm:text-[24rem]"
      >
        404
      </span>
      <Container className="py-24 sm:py-32 lg:py-40">
        <p className="label inline-flex items-center gap-3 text-mist">
          <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-electric shadow-glow-soft" />
          Error 404
        </p>
        <h1 className="mt-6 max-w-3xl text-title">This page took a wrong turn.</h1>
        <p className="mt-6 max-w-xl text-body text-mist">The page you were looking for does not exist or has moved. Let&rsquo;s get you back on the road.</p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link href="/" className={buttonClasses({ size: 'lg' })}>
            Back to home
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <a href={telHref(phone)} className="tabular inline-flex min-h-11 items-center text-small font-semibold text-white underline decoration-steel underline-offset-[6px] hover:decoration-white">
            Call {formatPhone(phone)}
          </a>
        </div>
        <ul className="mt-16 max-w-md border-t border-steel">
          {LINKS.map((l) => (
            <li key={l.href} className="border-b border-steel">
              <Link href={l.href} className="group flex min-h-14 items-center justify-between text-body text-mist hover:text-white">
                {l.label}
                <ArrowRight className="size-4 text-electric transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
