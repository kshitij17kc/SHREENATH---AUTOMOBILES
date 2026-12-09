'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { MouseEvent, ReactNode } from 'react'

import { scrollToBooking, setBookingPrefill } from '@/lib/booking-prefill'
import { bookServiceHref } from '@/lib/navigation'

type Props = {
  serviceSlug: string
  source?: 'website-accident'
  className?: string
  children: ReactNode
  'aria-label'?: string
}

/**
 * Link to the booking form with this service prefilled.
 * - Plain link: /book?service=slug (works without JavaScript).
 * - On pages that already contain the booking form (home, /book), it updates
 *   the form in place, scrolls smoothly and focuses the first field.
 */
export function BookServiceLink({ serviceSlug, source, className, children, ...rest }: Props) {
  const pathname = usePathname()
  const href = bookServiceHref(serviceSlug, source)

  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    if (!document.getElementById('booking')) return
    e.preventDefault()
    const query = href.slice(href.indexOf('?'))
    setBookingPrefill(`${pathname}${query}#booking`)
    scrollToBooking()
  }

  return (
    <Link href={href} onClick={onClick} className={className} {...rest}>
      {children}
    </Link>
  )
}
