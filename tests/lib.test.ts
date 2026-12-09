import { describe, expect, it } from 'vitest'

import { formatDays, to12h } from '@/components/layout/OpeningHoursList'
import { DEFAULT_WHATSAPP_MESSAGE } from '@/lib/constants'
import { addressLines, formatAddress, formatPhone, resolveSiteUrl, telHref, whatsappHref } from '@/lib/site'
import {
  INDIAN_MOBILE_REGEX,
  normaliseIndianMobile,
  normaliseRegistration,
  REF_CODE_REGEX,
  REGISTRATION_REGEX,
  slugify,
} from '@/lib/validation/patterns'

describe('phone helpers', () => {
  it('formats Indian mobiles consistently', () => {
    expect(formatPhone('9031770186')).toBe('+91 90317 70186')
    expect(telHref('7667398584')).toBe('tel:+917667398584')
  })

  it('normalises user input', () => {
    expect(normaliseIndianMobile('+91 90317-70186')).toBe('9031770186')
    expect(normaliseIndianMobile('09031770186')).toBe('9031770186')
  })

  it('validates 10-digit Indian mobiles', () => {
    expect(INDIAN_MOBILE_REGEX.test('9031770186')).toBe(true)
    expect(INDIAN_MOBILE_REGEX.test('5031770186')).toBe(false)
    expect(INDIAN_MOBILE_REGEX.test('903177018')).toBe(false)
  })
})

describe('whatsapp', () => {
  it('builds a wa.me link with the default message', () => {
    const url = whatsappHref('919031770186')
    expect(url.startsWith('https://wa.me/919031770186?text=')).toBe(true)
    expect(decodeURIComponent(url.split('text=')[1])).toBe(DEFAULT_WHATSAPP_MESSAGE)
  })
})

describe('address (NAP)', () => {
  const address = {
    streetAddress: 'Opposite Minakshi Cinema, Rani Sati Mandir Lane',
    locality: 'Ratu Road',
    city: 'Ranchi',
    state: 'Jharkhand',
    postalCode: null,
    country: 'India',
  }
  it('omits an empty PIN code instead of inventing one', () => {
    expect(formatAddress(address)).toBe('Opposite Minakshi Cinema, Rani Sati Mandir Lane, Ratu Road, Ranchi, Jharkhand')
    expect(addressLines(address)).toHaveLength(3)
  })
})

describe('registration + slugs', () => {
  it('normalises and validates registration numbers', () => {
    expect(normaliseRegistration('jh 01 ab 1234')).toBe('JH01AB1234')
    expect(REGISTRATION_REGEX.test('JH01AB1234')).toBe(true)
    expect(REGISTRATION_REGEX.test('22BH1234AA')).toBe(true)
    expect(REGISTRATION_REGEX.test('HELLO')).toBe(false)
  })

  it('slugifies titles with ampersands', () => {
    expect(slugify('Denting & Painting')).toBe('denting-and-painting')
  })

  it('validates ref codes', () => {
    expect(REF_CODE_REGEX.test('SA-03')).toBe(true)
    expect(REF_CODE_REGEX.test('SA3')).toBe(false)
  })
})

describe('opening hours formatting', () => {
  it('formats times and day ranges', () => {
    expect(to12h('09:00')).toBe('9:00 AM')
    expect(to12h('18:30')).toBe('6:30 PM')
    expect(formatDays(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])).toBe('Mon – Sat')
    expect(formatDays(['Sunday'])).toBe('Sun')
  })
})

describe('site url', () => {
  it('strips trailing slash', () => {
    expect(resolveSiteUrl('https://example.in/')).toBe('https://example.in')
  })
})
