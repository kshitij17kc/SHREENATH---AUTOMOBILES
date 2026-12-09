'use client'

import { ArrowUp, CalendarCheck, Phone } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { WhatsAppIcon } from '@/components/icons/BrandIcons'
import { cn } from '@/lib/cn'
import { BOOK_HREF } from '@/lib/navigation'

type Props = {
  whatsappHref: string
  phoneHref: string
  businessName: string
}

/**
 * Floating WhatsApp button (all pages), back-to-top button, and the sticky
 * mobile bar with Call + Book. On mobile the floating buttons sit above the bar.
 */
export function FloatingActions({ whatsappHref, phoneHref, businessName }: Props) {
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    document.getElementById('top')?.focus({ preventScroll: true })
  }

  return (
    <>
      <div className="fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-3 md:right-6 md:bottom-6">
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          tabIndex={showTop ? 0 : -1}
          aria-hidden={!showTop}
          className={cn(
            'inline-flex size-11 items-center justify-center rounded-(--radius-btn) border border-steel bg-graphite text-white transition-[opacity,transform,border-color] duration-300 hover:border-electric',
            showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0',
          )}
        >
          <ArrowUp className="size-5" aria-hidden="true" />
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Chat with ${businessName} on WhatsApp (opens in a new tab)`}
          className="group relative inline-flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_10px_28px_-10px_rgb(0_0_0/0.8)] ring-1 ring-white/15 transition-colors hover:bg-whatsapp-hover"
        >
          <WhatsAppIcon className="size-7" />
          <span className="pointer-events-none absolute right-[4.25rem] hidden rounded-(--radius-btn) border border-steel bg-graphite px-3 py-1.5 text-small font-semibold whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block">
            WhatsApp us
          </span>
        </a>
      </div>

      {/* Sticky mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-steel bg-carbon/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        <div className="grid grid-cols-2 gap-3 px-4 py-3">
          <a
            href={phoneHref}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-(--radius-btn) border border-white/80 text-small font-semibold text-white"
          >
            <Phone className="size-4" aria-hidden="true" />
            Call Now
          </a>
          <Link
            href={BOOK_HREF}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-(--radius-btn) bg-electric text-small font-semibold text-carbon transition-colors hover:bg-electric-hover hover:text-white"
          >
            <CalendarCheck className="size-4" aria-hidden="true" />
            Book Service
          </Link>
        </div>
      </div>
    </>
  )
}
