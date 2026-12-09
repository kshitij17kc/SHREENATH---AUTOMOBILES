'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, ChevronDown } from 'lucide-react'
import Image from 'next/image'
import { useId, useRef, useState, type KeyboardEvent } from 'react'

import { ServiceIcon } from '@/components/icons/ServiceIcon'
import { buttonClasses } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { ImageData } from '@/lib/media'

import { BookServiceLink } from './BookServiceLink'

export type SelectorService = {
  slug: string
  title: string
  icon: string
  description: string
  included: string[]
  image: ImageData
  whatsappHref: string
}

/** Image, description, included points and the two actions. Shared by both layouts. */
function ServiceDetail({ s, compact = false, imagePriority = false }: { s: SelectorService; compact?: boolean; imagePriority?: boolean }) {
  return (
    <>
      <div className={cn('relative overflow-hidden rounded-2xl border border-steel bg-carbon', compact ? 'aspect-[16/10]' : 'aspect-[2/1]')}>
        <Image
          src={s.image.src}
          alt={s.image.alt}
          fill
          sizes={compact ? '100vw' : '(min-width: 1320px) 760px, 58vw'}
          loading={imagePriority ? 'eager' : undefined}
          className="object-cover"
        />
        {/* Blue rim light + darkening toward the text */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(120%_80%_at_100%_0%,rgb(45_125_255/0.28),transparent_55%),linear-gradient(0deg,rgb(10_12_16/0.75),transparent_55%)]"
        />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--color-electric),transparent)]" />
      </div>

      <div className={compact ? 'mt-6' : 'mt-7'}>
        {/* 2rem = the minimum of the title scale: big, but sized for a panel */}
        {!compact && <h3 className="text-[2rem] leading-tight">{s.title}</h3>}
        <p className={cn('max-w-2xl text-body text-mist', !compact && 'mt-3')}>{s.description}</p>
        {s.included.length > 0 && (
          <>
            <p className="label mt-7 text-muted">What&rsquo;s included</p>
            <ul className="mt-3 grid gap-2.5">
              {s.included.map((item) => (
                <li key={item} className="flex gap-3 text-body text-white">
                  <Check className="mt-1 size-4 shrink-0 text-electric" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <BookServiceLink serviceSlug={s.slug} className={buttonClasses({ size: 'lg' })} aria-label={`Book ${s.title}`}>
            Book this service
            <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
          </BookServiceLink>
          <a
            href={s.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-white underline decoration-steel underline-offset-[6px] transition-colors hover:decoration-white"
          >
            Ask on WhatsApp <span aria-hidden="true">→</span>
            <span className="sr-only">about {s.title} (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </>
  )
}

/**
 * Desktop (≥1024px): vertical tablist + sticky preview panel with a crossfade.
 * Mobile/tablet: accordion, one item open at a time.
 */
export function ServiceSelector({ services }: { services: SelectorService[] }) {
  const uid = useId()
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState<number | null>(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const current = services[active]

  function onTabKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const last = services.length - 1
    const next = { ArrowDown: i === last ? 0 : i + 1, ArrowUp: i === 0 ? last : i - 1, Home: 0, End: last }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <>
      {/* ── Desktop: tablist + preview ─────────────────────────── */}
      <div className="hidden lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 xl:gap-24">
        <div role="tablist" aria-orientation="vertical" aria-label="Services" className="flex flex-col self-start border-t border-steel">
          {services.map((s, i) => {
            const selected = i === active
            return (
              <button
                key={s.slug}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                id={`${uid}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${uid}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cn(
                  'group relative flex min-h-16 items-center gap-4 border-b border-steel px-5 text-left text-[1.125rem] font-semibold transition-colors duration-200',
                  selected ? 'bg-graphite text-white' : 'text-mist hover:bg-graphite/40 hover:text-white',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-y-0 left-0 w-0.5 bg-electric transition-opacity duration-200',
                    selected ? 'opacity-100 shadow-[0_0_12px_1px_rgb(45_125_255/0.6)]' : 'opacity-0',
                  )}
                />
                <ServiceIcon name={s.icon} className="size-5 shrink-0 text-electric" strokeWidth={1.75} />
                {s.title}
              </button>
            )
          })}
        </div>

        <div
          id={`${uid}-panel`}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${active}`}
          tabIndex={0}
          className="sticky top-28 grid self-start rounded-2xl focus-visible:outline-offset-8"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={current.slug}
              className="[grid-area:1/1]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <ServiceDetail s={current} imagePriority={active === 0} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ── Mobile / tablet: accordion ─────────────────────────── */}
      <ul className="border-t border-steel lg:hidden">
        {services.map((s, i) => {
          const expanded = open === i
          return (
            <li key={s.slug} className="border-b border-steel">
              <h3 className="text-body">
                <button
                  type="button"
                  id={`${uid}-acc-${i}`}
                  aria-expanded={expanded}
                  aria-controls={`${uid}-acc-panel-${i}`}
                  onClick={() => setOpen(expanded ? null : i)}
                  className={cn(
                    'relative flex min-h-16 w-full items-center gap-4 py-4 pr-1 pl-4 text-left font-sans text-[1.125rem] font-semibold transition-colors',
                    expanded ? 'text-white' : 'text-mist hover:text-white',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn('absolute inset-y-3 left-0 w-0.5 bg-electric transition-opacity', expanded ? 'opacity-100' : 'opacity-0')}
                  />
                  <ServiceIcon name={s.icon} className="size-5 shrink-0 text-electric" strokeWidth={1.75} />
                  <span className="flex-1">{s.title}</span>
                  <ChevronDown
                    className={cn('size-5 shrink-0 text-muted transition-transform duration-300', expanded && 'rotate-180 text-white')}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              <div
                id={`${uid}-acc-panel-${i}`}
                role="region"
                aria-labelledby={`${uid}-acc-${i}`}
                hidden={!expanded}
                className="pb-10 pl-4"
              >
                {expanded && <ServiceDetail s={s} compact />}
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
