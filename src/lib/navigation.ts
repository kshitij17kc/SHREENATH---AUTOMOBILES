export type NavItem = { label: string; href: string }

export const MAIN_NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Accident Repair', href: '/accident-repair' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
]

export const BOOK_HREF = '/book'

/** Booking page with a service (and optionally a source) prefilled. */
export function bookServiceHref(serviceSlug: string, source?: 'website-accident'): string {
  const params = new URLSearchParams({ service: serviceSlug })
  if (source) params.set('source', source)
  return `/book?${params.toString()}`
}

export const LEGAL_NAV: NavItem[] = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms of Service', href: '/terms' },
]
