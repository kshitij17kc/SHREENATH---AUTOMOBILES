import { describe, expect, it, vi } from 'vitest'

import { exportBookingsCsv } from '@/collections/bookings-export'
import { Bookings } from '@/collections/Bookings'
import { Brands } from '@/collections/Brands'
import { Enquiries } from '@/collections/Enquiries'
import { Gallery } from '@/collections/Gallery'
import { Media } from '@/collections/Media'
import { Services } from '@/collections/Services'
import { Testimonials } from '@/collections/Testimonials'
import { Users } from '@/collections/Users'
import { SiteSettings } from '@/globals/SiteSettings'

/**
 * Payload applies these access functions to REST, GraphQL and the admin alike,
 * so "anonymous → false" here means the public cannot create, read or change
 * these records through any API. (tests/live-access.test.ts checks the running site.)
 */
type AccessFn = (args: { req: { user: unknown } }) => unknown
const anon = { req: { user: null } }
const admin = { req: { user: { id: 1, email: 'owner@example.com', collection: 'users' } } }
const call = (fn: unknown, args: { req: { user: unknown } }) => (fn as AccessFn)(args)

describe('access control', () => {
  it.each([
    ['bookings', Bookings],
    ['enquiries', Enquiries],
  ])('the public cannot create, read, update or delete %s', (_name, c) => {
    for (const op of ['create', 'read', 'update', 'delete'] as const) {
      expect(call(c.access![op], anon)).toBe(false)
      expect(call(c.access![op], admin)).toBe(true)
    }
  })

  it('only admins can manage users; there is no public sign-up', () => {
    for (const op of ['create', 'read', 'update', 'delete'] as const)
      expect(call(Users.access![op], anon)).toBe(false)
    expect(call(Users.access!.admin, anon)).toBe(false)
  })

  it.each([
    ['services', Services],
    ['gallery', Gallery],
    ['testimonials', Testimonials],
    ['brands', Brands],
    ['media', Media],
  ])('the public can only read %s (and only visible items), never change them', (_name, c) => {
    for (const op of ['create', 'update', 'delete'] as const)
      expect(call(c.access![op], anon)).toBe(false)
    const read = call(c.access!.read, anon)
    expect(
      read === true || (typeof read === 'object' && JSON.stringify(read).includes('visible')),
    ).toBe(true)
  })

  it('Site Settings are public to read but only admins can update', () => {
    expect(call(SiteSettings.access!.read, anon)).toBe(true)
    expect(call(SiteSettings.access!.update, anon)).toBe(false)
  })
})

describe('CSV export endpoint', () => {
  it('refuses anonymous requests with 401 and never queries the database', async () => {
    const find = vi.fn()
    const res = await exportBookingsCsv({ user: null, query: {}, payload: { find } } as never)
    expect(res.status).toBe(401)
    expect(find).not.toHaveBeenCalled()
  })

  it('returns an escaped CSV with pickup fields for admins, using their access rights and the current filter', async () => {
    const find = vi.fn().mockResolvedValue({
      docs: [
        {
          id: 9,
          name: '=cmd|"/c calc"',
          mobile: '9031770186',
          carBrand: 'Tata',
          carModel: 'Nexon',
          service: { id: 1, title: 'AC Repair & Maintenance' },
          preferredDate: '2026-12-15T06:30:00.000Z',
          preferredTime: 'morning',
          status: 'pending',
          pickupRequested: true,
          dropRequested: true,
          pickupAddress: 'Line 1\nLine 2',
          pickupArea: 'Lalpur',
          pickupMapLink: 'https://www.google.com/maps/search/?api=1&query=Lalpur',
          createdAt: '2026-12-09T00:00:00.000Z',
        },
      ],
    })
    const user = admin.req.user
    const res = await exportBookingsCsv({
      user,
      query: { where: { pickupRequested: { equals: 'true' } } },
      payload: { find },
    } as never)
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/csv')
    expect(res.headers.get('content-disposition')).toMatch(
      /attachment; filename="bookings-\d{4}-\d{2}-\d{2}\.csv"/,
    )
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'bookings',
        overrideAccess: false,
        user,
        where: { pickupRequested: { equals: 'true' } },
      }),
    )
    const body = await res.text()
    expect(body).toContain('Pickup requested,Drop back,Pickup address')
    expect(body).toContain(`"'=cmd|""/c calc"""`) // formula neutralised + quotes escaped
    expect(body).toContain('"Line 1\nLine 2"') // newline kept inside quotes
    expect(body).toContain('Yes,Yes,')
    expect(body).toContain('Lalpur')
  })
})
