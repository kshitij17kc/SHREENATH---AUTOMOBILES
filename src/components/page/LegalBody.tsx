import type { ReactNode } from 'react'

import { Section } from '@/components/ui/Section'

export type LegalSection = { id: string; title: string; body: ReactNode }

/** Readable long-form layout: contents on the left (desktop), sections on the right. */
export function LegalBody({ sections, updated }: { sections: LegalSection[]; updated: string }) {
  return (
    <Section tone="carbon" className="pt-14 sm:pt-16 lg:pt-20" containerClassName="grid gap-12 lg:grid-cols-12 lg:gap-20">
      <nav aria-label="On this page" className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <p className="label text-muted">On this page</p>
          <ol className="mt-4 border-t border-steel">
            {sections.map((s, i) => (
              <li key={s.id} className="border-b border-steel">
                <a href={`#${s.id}`} className="flex min-h-11 items-center gap-3 py-2 text-small text-mist hover:text-white">
                  <span className="tabular font-mono text-muted">{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-small text-muted">Last updated: {updated}</p>
        </div>
      </nav>
      <div className="flex max-w-3xl flex-col gap-12 lg:col-span-8">
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-28">
            <h2 id={`${s.id}-title`} className="text-body leading-tight">
              <span className="tabular mr-3 font-mono text-small text-muted">{String(i + 1).padStart(2, '0')}</span>
              {s.title}
            </h2>
            <div className="mt-4 flex flex-col gap-4 text-body text-mist [&_a]:text-white [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:text-white [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
              {s.body}
            </div>
          </section>
        ))}
      </div>
    </Section>
  )
}
