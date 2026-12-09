import { describe, expect, it } from 'vitest'

import { addDays, formatBookingDate, todayInIndia } from '@/lib/dates'
import { bookServiceHref } from '@/lib/navigation'
import { bookingWhatsappMessage } from '@/lib/site'
import { formatRegistration } from '@/lib/validation/patterns'
import { bookingSchema, enquirySchema, fieldErrorsOf } from '@/lib/validation/schemas'

const today = todayInIndia()
const valid = {
  name: 'Rahul Kumar',
  mobile: '+91 90317 70186',
  carBrand: 'Maruti Suzuki',
  carModel: 'Swift',
  registration: 'jh 01 ab 1234',
  service: 'general-car-servicing',
  preferredDate: addDays(today, 1),
  preferredTime: 'morning',
  description: '',
  source: 'website',
}

function errors(input: unknown) {
  const r = bookingSchema.safeParse(input)
  return r.success ? {} : fieldErrorsOf(r.error)
}

describe('booking schema', () => {
  it('accepts a valid booking and normalises mobile + registration', () => {
    const r = bookingSchema.parse(valid)
    expect(r.mobile).toBe('9031770186')
    expect(r.registration).toBe('JH01AB1234')
    expect(r.description).toBeUndefined()
  })

  it('requires the core fields with inline messages', () => {
    const e = errors({ ...valid, name: '', carBrand: ' ', carModel: '', service: '', preferredTime: '' })
    expect(Object.keys(e).sort()).toEqual(['carBrand', 'carModel', 'name', 'preferredTime', 'service'])
  })

  it.each(['12345', '5031770186', '90317701861', 'abcdefghij'])('rejects mobile %s', (mobile) => {
    expect(errors({ ...valid, mobile }).mobile).toBe('Enter a valid 10-digit Indian mobile number.')
  })

  it('rejects past dates and dates beyond the booking window', () => {
    expect(errors({ ...valid, preferredDate: addDays(today, -1) }).preferredDate).toMatch(/today or a later date/)
    expect(errors({ ...valid, preferredDate: addDays(today, 91) }).preferredDate).toMatch(/within the next 90 days/)
    expect(errors({ ...valid, preferredDate: today }).preferredDate).toBeUndefined()
  })

  it('treats registration as optional but checks its shape', () => {
    expect(errors({ ...valid, registration: '' }).registration).toBeUndefined()
    expect(errors({ ...valid, registration: 'HELLO' }).registration).toBeDefined()
  })

  it('falls back to the website source for unknown values', () => {
    expect(bookingSchema.parse({ ...valid, source: 'admin' }).source).toBe('website')
    expect(bookingSchema.parse({ ...valid, source: 'website-accident' }).source).toBe('website-accident')
  })
})

describe('enquiry schema', () => {
  const base = { name: 'Priya', mobile: '7667398584', email: '', message: 'Do you repair Hyundai AC?' }
  it('accepts an empty optional email', () => {
    expect(enquirySchema.parse(base).email).toBeUndefined()
  })
  it('rejects a malformed email and a too-short message', () => {
    const r = enquirySchema.safeParse({ ...base, email: 'not-an-email', message: 'hi' })
    expect(r.success).toBe(false)
    if (!r.success) expect(Object.keys(fieldErrorsOf(r.error)).sort()).toEqual(['email', 'message'])
  })
})

describe('helpers', () => {
  it('formats registrations like a number plate', () => {
    expect(formatRegistration('jh01ab1234')).toBe('JH 01 AB 1234')
    expect(formatRegistration('22bh1234aa')).toBe('22 BH 1234 AA')
    expect(formatRegistration('JH-01-1234')).toBe('JH 01 1234')
    expect(formatRegistration('')).toBe('')
  })

  it('formats dates for India', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(formatBookingDate('2026-12-14')).toBe('Mon, 14 Dec 2026')
  })

  it('computes today in IST, not UTC', () => {
    // 20:00 UTC on 8 Dec is 01:30 on 9 Dec in India.
    expect(todayInIndia(new Date('2026-12-08T20:00:00Z'))).toBe('2026-12-09')
  })

  it('builds prefill links for the booking form', () => {
    expect(bookServiceHref('accident-repair', 'website-accident')).toBe('/book?service=accident-repair&source=website-accident')
  })

  it('builds a WhatsApp message with only the filled-in details', () => {
    const msg = bookingWhatsappMessage('Shreenath Automobiles', { name: 'Rahul', service: 'Car Diagnostics', reference: '42' })
    expect(msg).toContain('Request no.: 42')
    expect(msg).toContain('Name: Rahul')
    expect(msg).toContain('Service: Car Diagnostics')
    expect(msg).not.toContain('Mobile:')
    expect(msg).not.toContain('confirmed')
  })
})
