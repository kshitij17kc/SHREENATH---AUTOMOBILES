'use client'

import { Menu, Phone, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import { ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { BOOK_HREF, MAIN_NAV } from '@/lib/navigation'

import { Logo } from './Logo'

type NavbarProps = {
  businessName: string
  locality: string
  phoneDisplay: string
  phoneHref: string
}

function isActive(pathname: string, href: string) {
  if (href.includes('#')) return false
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Navbar({ businessName, locality, phoneDisplay, phoneHref }: NavbarProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = useCallback((restoreFocus = true) => {
    setOpen(false)
    if (restoreFocus) toggleRef.current?.focus()
  }, [])

  // Close the menu when the route changes (state adjusted during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  // Seamless with the hero at the top; carbon with a steel line once scrolled.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const solid = scrolled || open

  // Body scroll lock, Esc to close, focus trap.
  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []).filter(
        (el) => el.offsetParent !== null,
      )
    focusables()[0]?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
        return
      }
      if (e.key !== 'Tab') return
      const items = [toggleRef.current, ...focusables()].filter(Boolean) as HTMLElement[]
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)

    const mq = window.matchMedia('(min-width: 1024px)')
    const onResize = () => mq.matches && setOpen(false)
    mq.addEventListener('change', onResize)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onResize)
    }
  }, [open, close])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300',
        solid ? 'border-steel bg-carbon/95 backdrop-blur-md' : 'border-transparent bg-carbon',
      )}
    >
      <div className="mx-auto flex h-[72px] w-full max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
        <Logo name={businessName} locality={locality} className="min-w-0" priority />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {MAIN_NAV.map((item) => {
              const active = isActive(pathname, item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative inline-flex min-h-11 items-center px-3.5 text-small font-semibold tracking-wide transition-colors',
                      active ? 'text-white' : 'text-mist hover:text-white',
                    )}
                  >
                    {item.label}
                    {active && (
                      <span aria-hidden="true" className="absolute inset-x-3.5 bottom-1 h-0.5 rounded-full bg-electric shadow-glow-soft" />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={phoneHref}
            className="hidden min-h-11 items-center gap-2 px-3 text-small font-semibold text-mist transition-colors hover:text-white xl:inline-flex"
          >
            <Phone className="size-4 text-electric" aria-hidden="true" />
            <span className="tabular">{phoneDisplay}</span>
          </a>
          <ButtonLink href={BOOK_HREF} className="max-sm:hidden">
            Book a Service
          </ButtonLink>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-(--radius-btn) border border-steel text-white transition-colors hover:border-white/60 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => (open ? close(false) : setOpen(true))}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        className="fixed inset-x-0 top-[73px] bottom-0 z-40 overflow-y-auto bg-carbon lg:hidden"
      >
        <div aria-hidden="true" className="texture-grid pointer-events-none absolute inset-0" />
        <nav aria-label="Mobile" className="relative px-5 pt-4 pb-10 sm:px-8">
          <ul className="flex flex-col">
            {MAIN_NAV.map((item) => {
              const active = isActive(pathname, item.href)
              return (
                <li key={item.href} className="border-b border-steel">
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => close(false)}
                    className={cn(
                      'font-display font-wide flex min-h-16 items-center justify-between text-body font-extrabold',
                      active ? 'text-white' : 'text-mist hover:text-white',
                    )}
                  >
                    {item.label}
                    {active && <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-electric shadow-glow-soft" />}
                  </Link>
                </li>
              )
            })}
          </ul>
          <div className="mt-8 flex flex-col gap-3">
            <ButtonLink href={BOOK_HREF} size="lg" fullWidth onClick={() => close(false)}>
              Book a Service
            </ButtonLink>
            <ButtonLink href={phoneHref} variant="secondary" size="lg" fullWidth>
              <Phone className="size-4" aria-hidden="true" />
              Call {phoneDisplay}
            </ButtonLink>
          </div>
        </nav>
      </div>
    </header>
  )
}
