import { ChevronDown } from 'lucide-react'

import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'

export type FaqItem = { q: string; a: string }

/** Native <details> accordion: keyboard and screen-reader friendly with no JavaScript. */
export function Faq({ items, title = 'Questions car owners ask', tone = 'graphite' }: { items: FaqItem[]; title?: string; tone?: 'carbon' | 'graphite' }) {
  return (
    <Section tone={tone} texture="carbon" aria-labelledby="faq-title" containerClassName="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-4">
        <SectionHeading id="faq-title" eyebrow="FAQ" title={title} spacing="" />
      </div>
      <div className="border-t border-steel lg:col-span-8">
        {items.map((f) => (
          <details key={f.q} className="group border-b border-steel">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.125rem] font-semibold text-white marker:hidden [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown className="size-5 shrink-0 text-electric transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="max-w-3xl pb-6 text-body text-mist">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}
