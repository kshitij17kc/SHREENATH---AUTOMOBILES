import { ArrowRight, Phone } from 'lucide-react'
import type { ReactNode } from 'react'

import { Container } from '@/components/ui/Container'
import type { SiteSetting } from '@/payload-types'
import { formatPhone, telHref } from '@/lib/site'

/** Closing band: one primary action plus a quiet phone link. */
export function CtaBand({ settings, title, text, action }: { settings: SiteSetting; title: string; text?: string; action: ReactNode }) {
  return (
    <section aria-label={title} className="relative isolate overflow-hidden border-t border-steel bg-carbon py-20 sm:py-24">
      <div aria-hidden="true" className="texture-carbon absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--color-electric),transparent)]" />
      <Container className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-title">{title}</h2>
          {text && <p className="mt-5 text-body text-mist">{text}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          {action}
          <a href={telHref(settings.phonePrimary)} className="tabular inline-flex min-h-11 items-center gap-2 text-small font-semibold text-white hover:underline">
            <Phone className="size-4 text-electric" aria-hidden="true" />
            {formatPhone(settings.phonePrimary)}
          </a>
        </div>
      </Container>
    </section>
  )
}

export function CtaArrow() {
  return <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
}
