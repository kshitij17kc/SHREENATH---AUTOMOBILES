'use client'

import { useSyncExternalStore } from 'react'

/**
 * "Book This Service" links put the service into the URL (?service=slug#booking).
 * The booking form reads it from here, so prefill works on a fresh page load
 * (no JavaScript needed to follow the link) and on in-page clicks.
 */
const EVENT = 'sa:booking-prefill'

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(EVENT, onChange)
  }
}

export function useLocationSearch(): string {
  return useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  )
}

/** Updates the URL without navigation and notifies the booking form. */
export function setBookingPrefill(href: string) {
  const url = new URL(href, window.location.href)
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  window.dispatchEvent(new Event(EVENT))
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Scrolls to the booking form and moves focus to its first field. */
export function scrollToBooking() {
  const section = document.getElementById('booking')
  if (!section) return
  section.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  const first = section.querySelector<HTMLElement>('input:not([type=hidden]):not([tabindex="-1"]), select')
  window.setTimeout(() => first?.focus({ preventScroll: true }), prefersReducedMotion() ? 0 : 600)
}
