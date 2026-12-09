import { beforeEach, describe, expect, it } from 'vitest'

import { exportWhere } from '@/collections/bookings-export'
import { Users } from '@/collections/Users'
import { adminListUrl, indiaDayRange, whereQuery } from '@/lib/admin-links'
import { bookingReplyMessage, enquiryReplyMessage } from '@/lib/admin-messages'
import { passwordProblem } from '@/lib/password'
import { checkRateLimit, resetMemoryRateLimits } from '@/lib/rate-limit-core'
import { customerWhatsappHref } from '@/lib/site'

describe('admin password policy', () => {
  it.each([
    ['short1', /at least 12/],
    ['onlylettersherenow', /letters and numbers/],
    ['111111111111', /letters and numbers/],
    ['aaaaaaaaaaa1', /repetitive/],
    ['Password1234', /easy to guess/],
    ['shreenath2026', /easy to guess/],
    ['kshitij-garage-77', /email name/],
  ])('rejects %s', (pw, message) => {
    expect(passwordProblem(pw, 'kshitij@example.com')).toMatch(message)
  })

  it('accepts a long passphrase with letters and numbers', () => {
    expect(passwordProblem('Swift service at 9 on Monday', 'owner@example.com')).toBeNull()
  })

  it('is enforced by the Users collection before saving', () => {
    const hook = Users.hooks!.beforeValidate![0]
    const run = (password: string) =>
      hook({ data: { email: 'owner@example.com', password }, operation: 'create' } as never)
    expect(() => run('short')).toThrow()
    expect(() => run('Swift service at 9 on Monday')).not.toThrow()
  })

  it('uses secure, HttpOnly-by-default cookies and account lockout', () => {
    const auth = Users.auth as {
      maxLoginAttempts: number
      lockTime: number
      cookies: { sameSite: string }
    }
    expect(auth.maxLoginAttempts).toBe(5)
    expect(auth.lockTime).toBe(15 * 60 * 1000)
    expect(auth.cookies.sameSite).toBe('Lax')
  })
})

describe('admin login rate limit', () => {
  beforeEach(() => resetMemoryRateLimits())

  it('allows 10 attempts per IP in 15 minutes, then blocks', async () => {
    const results = []
    for (let i = 0; i < 11; i++) results.push(await checkRateLimit('login', '203.0.113.9'))
    expect(results.slice(0, 10).every(Boolean)).toBe(true)
    expect(results[10]).toBe(false)
    expect(await checkRateLimit('login', '203.0.113.10')).toBe(true) // other IPs unaffected
  })

  it('blocks a login operation with HTTP 429 once the limit is hit', async () => {
    const hook = Users.hooks!.beforeOperation![0]
    const req = { headers: new Headers({ 'x-forwarded-for': '198.51.100.7' }) }
    for (let i = 0; i < 10; i++) await hook({ operation: 'login', req } as never)
    await expect(hook({ operation: 'login', req } as never)).rejects.toMatchObject({ status: 429 })
    // Other operations are never limited by this hook.
    await expect(hook({ operation: 'read', req } as never)).resolves.toBeUndefined()
  })
})

describe('CSV export filters', () => {
  it('passes the list filter through', () => {
    expect(exportWhere({ where: { status: { equals: 'pending' } } })).toEqual({
      status: { equals: 'pending' },
    })
  })

  it('turns the search box into an OR across the searchable fields', () => {
    const w = exportWhere({ search: ' swift ' }) as { or: Record<string, unknown>[] }
    expect(w.or).toContainEqual({ name: { like: 'swift' } })
    expect(w.or).toContainEqual({ carModel: { like: 'swift' } })
    expect(w.or).toContainEqual({ pickupArea: { like: 'swift' } })
  })

  it('combines filter and search, and exports everything when neither is set', () => {
    const w = exportWhere({ where: { pickupRequested: { equals: 'true' } }, search: 'Ravi' }) as {
      and: unknown[]
    }
    expect(w.and).toHaveLength(2)
    expect(exportWhere({})).toBeUndefined()
  })
})

describe('admin links and messages', () => {
  it('builds Payload list URLs with nested filters', () => {
    expect(adminListUrl('bookings', { status: { equals: 'pending' } })).toBe(
      '/admin/collections/bookings?where%5Bstatus%5D%5Bequals%5D=pending',
    )
    expect(whereQuery({ and: [{ status: { not_in: ['cancelled', 'completed'] } }] })).toBe(
      'where%5Band%5D%5B0%5D%5Bstatus%5D%5Bnot_in%5D%5B0%5D=cancelled&where%5Band%5D%5B0%5D%5Bstatus%5D%5Bnot_in%5D%5B1%5D=completed',
    )
  })

  it('uses India midnight for "today"', () => {
    expect(indiaDayRange('2026-12-11')).toEqual({
      greater_than_equal: '2026-12-10T18:30:00.000Z',
      less_than: '2026-12-11T18:30:00.000Z',
    })
  })

  it('opens WhatsApp to the customer with a neutral starting message', () => {
    const msg = bookingReplyMessage({
      name: 'Ravi',
      id: 5,
      date: 'Fri, 11 Dec 2026',
      time: 'Morning',
    })
    expect(msg).toBe(
      'Namaste Ravi, this is Shreenath Automobiles about your service request #5 for Fri, 11 Dec 2026, Morning.',
    )
    expect(msg.toLowerCase()).not.toContain('confirmed')
    expect(enquiryReplyMessage({ name: 'Asha' })).toContain('replying to your enquiry')
    expect(customerWhatsappHref('90317 70186', 'Hi')).toBe('https://wa.me/919031770186?text=Hi')
  })
})
