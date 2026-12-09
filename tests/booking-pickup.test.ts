import { beforeEach, describe, expect, it, vi } from 'vitest'

import { bookingsToCsv, csvCell } from '@/collections/bookings-export'
import { IDLE } from '@/lib/forms'
import { addDays, todayInIndia } from '@/lib/dates'
import { pickupEnabled, pickupMapUrl } from '@/lib/pickup'
import { bookingWhatsappMessage } from '@/lib/site'
import { bookingSchema, PICKUP_ERRORS } from '@/lib/validation/schemas'
import type { Booking } from '@/payload-types'

const find = vi.fn()
const create = vi.fn()
const findGlobal = vi.fn()

vi.mock('server-only', () => ({}))
vi.mock('next/headers', () => ({
  headers: async () =>
    new Headers({ 'x-forwarded-for': `198.51.100.${Math.floor(Math.random() * 250)}` }),
}))
vi.mock('@/lib/payload', () => ({ getPayloadClient: async () => ({ find, create, findGlobal }) }))

const { submitBooking } = await import('@/app/(frontend)/actions')

const base = {
  name: 'Ravi Kumar',
  mobile: '9031770186',
  carBrand: 'Maruti Suzuki',
  carModel: 'Swift',
  service: 'general-car-servicing',
  preferredDate: addDays(todayInIndia(), 2),
  preferredTime: 'morning',
}

describe('pickup validation', () => {
  it('needs no pickup fields when pickup is off', () => {
    const r = bookingSchema.safeParse({ ...base, pickupRequested: false })
    expect(r.success).toBe(true)
    expect(r.success && r.data.pickupRequested).toBe(false)
  })

  it('requires address and area only when pickup is requested', () => {
    const r = bookingSchema.safeParse({ ...base, pickupRequested: true })
    expect(r.success).toBe(false)
    const issues = r.error!.issues.map((i) => [i.path[0], i.message])
    expect(issues).toContainEqual(['pickupAddress', PICKUP_ERRORS.address])
    expect(issues).toContainEqual(['pickupArea', PICKUP_ERRORS.area])
  })

  it('shows pickup errors together with other field errors', () => {
    const r = bookingSchema.safeParse({ ...base, name: '', pickupRequested: true })
    const fields = r.error!.issues.map((i) => i.path[0])
    expect(fields).toEqual(expect.arrayContaining(['name', 'pickupAddress', 'pickupArea']))
  })

  it('accepts form-style strings for toggles and coordinates', () => {
    const r = bookingSchema.parse({
      ...base,
      pickupRequested: 'true',
      pickupAddress: 'House 12, Rani Sati Mandir Lane',
      pickupArea: 'Ratu Road',
      pickupLandmark: '',
      pickupTime: '09:30',
      dropRequested: 'true',
      pickupLat: '23.389432',
      pickupLng: '85.312345',
    })
    expect(r).toMatchObject({
      pickupRequested: true,
      dropRequested: true,
      pickupLat: 23.389432,
      pickupLng: 85.312345,
      pickupTime: '09:30',
    })
    expect(r.pickupLandmark).toBeUndefined()
  })

  it('rejects impossible coordinates and times', () => {
    const r = bookingSchema.safeParse({
      ...base,
      pickupRequested: true,
      pickupAddress: 'House 12, Main Road',
      pickupArea: 'Lalpur',
      pickupLat: '123',
      pickupTime: '25:00',
    })
    const fields = r.error!.issues.map((i) => i.path[0])
    expect(fields).toEqual(expect.arrayContaining(['pickupLat', 'pickupTime']))
  })
})

describe('pickup helpers', () => {
  it('treats an empty setting as on and only an explicit false as off', () => {
    expect(pickupEnabled({ pickupAvailable: null })).toBe(true)
    expect(pickupEnabled({})).toBe(true)
    expect(pickupEnabled({ pickupAvailable: false })).toBe(false)
  })

  it('links exact coordinates when captured, otherwise the typed address with the city', () => {
    expect(pickupMapUrl({ lat: 23.3894321, lng: 85.312345, address: 'ignored' })).toBe(
      'https://www.google.com/maps/search/?api=1&query=23.389432%2C85.312345',
    )
    expect(pickupMapUrl({ address: 'House 12', area: 'Ratu Road', city: 'Ranchi' })).toBe(
      'https://www.google.com/maps/search/?api=1&query=House%2012%2C%20Ratu%20Road%2C%20Ranchi',
    )
    expect(pickupMapUrl({})).toBeNull()
  })

  it('adds pickup details and the map link to the WhatsApp message', () => {
    const msg = bookingWhatsappMessage('Shreenath Automobiles', {
      name: 'Ravi',
      pickup: {
        address: 'House 12',
        area: 'Ratu Road',
        landmark: '',
        time: '09:30',
        drop: true,
        mapUrl: 'https://maps.example/x',
      },
    })
    expect(msg).toContain('Pickup: Yes')
    expect(msg).toContain('Pickup address: House 12')
    expect(msg).toContain('Area: Ratu Road')
    expect(msg).toContain('Preferred pickup time: 09:30')
    expect(msg).toContain('Drop back after service: Yes')
    expect(msg).toContain('Map: https://maps.example/x')
    expect(msg).not.toContain('Landmark:')
    expect(bookingWhatsappMessage('X', { name: 'Ravi' })).not.toContain('Pickup')
  })
})

describe('CSV export', () => {
  it('includes the pickup columns and values', () => {
    const csv = bookingsToCsv([
      {
        id: 7,
        name: 'Ravi, Jr.',
        mobile: '9031770186',
        carBrand: 'Maruti Suzuki',
        carModel: 'Swift',
        service: { id: 1, title: 'General Car Servicing' },
        preferredDate: '2026-12-11T06:30:00.000Z',
        preferredTime: 'morning',
        status: 'pending',
        pickupRequested: true,
        dropRequested: false,
        pickupAddress: 'House 12',
        pickupArea: 'Ratu Road',
        pickupLat: 23.38,
        pickupLng: 85.31,
        pickupMapLink: 'https://www.google.com/maps/search/?api=1&query=23.38%2C85.31',
        createdAt: '2026-12-09T00:00:00.000Z',
        updatedAt: '2026-12-09T00:00:00.000Z',
      } as unknown as Booking,
    ])
    const [header, row] = csv.replace(/^﻿/, '').trim().split('\r\n')
    expect(header).toContain(
      'Pickup requested,Drop back,Pickup address,Pickup landmark,Pickup area,Pickup time,Pickup latitude,Pickup longitude,Pickup map link',
    )
    expect(row).toContain('"Ravi, Jr."')
    expect(row).toContain('General Car Servicing')
    expect(row).toContain('Yes,No,House 12,,Ratu Road,,23.38,85.31,https://www.google.com/maps/')
  })

  it('neutralises spreadsheet formulas', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`)
    expect(csvCell('+91 90317')).toBe("'+91 90317")
  })
})

describe('submitBooking with pickup', () => {
  const form = (extra: Record<string, string>) => {
    const fd = new FormData()
    for (const [k, v] of Object.entries({ ...base, ...extra })) fd.set(k, v)
    return fd
  }

  beforeEach(() => {
    process.env.DATABASE_URI = 'postgres://mock'
    find.mockReset().mockResolvedValue({ docs: [{ id: 3, slug: 'general-car-servicing' }] })
    create.mockReset().mockResolvedValue({ id: 42 })
    findGlobal.mockReset().mockResolvedValue({ pickupAvailable: true })
  })

  const pickupForm = {
    pickupRequested: 'true',
    pickupAddress: 'House 12, Rani Sati Mandir Lane',
    pickupArea: 'Ratu Road',
    pickupLandmark: 'Opposite Minakshi Cinema',
    pickupTime: '10:00',
    dropRequested: 'true',
    pickupLat: '23.389432',
    pickupLng: '85.312345',
  }

  it('saves the pickup details with the booking', async () => {
    expect(await submitBooking(IDLE, form(pickupForm))).toEqual({
      status: 'success',
      reference: '42',
    })
    expect(create.mock.calls[0][0].data).toMatchObject({
      status: 'pending',
      pickupRequested: true,
      dropRequested: true,
      pickupAddress: 'House 12, Rani Sati Mandir Lane',
      pickupArea: 'Ratu Road',
      pickupLandmark: 'Opposite Minakshi Cinema',
      pickupTime: '10:00',
      pickupLat: 23.389432,
      pickupLng: 85.312345,
    })
  })

  it('ignores pickup fields when the owner has switched pickup off', async () => {
    findGlobal.mockResolvedValue({ pickupAvailable: false })
    await submitBooking(IDLE, form(pickupForm))
    const data = create.mock.calls[0][0].data
    expect(data).toMatchObject({ pickupRequested: false, dropRequested: false })
    expect(data).not.toHaveProperty('pickupAddress')
  })

  it('returns field errors when pickup is on but the address is missing', async () => {
    const r = await submitBooking(IDLE, form({ pickupRequested: 'true' }))
    expect(r.status).toBe('invalid')
    expect(r.status === 'invalid' && r.fieldErrors).toMatchObject({
      pickupAddress: PICKUP_ERRORS.address,
      pickupArea: PICKUP_ERRORS.area,
    })
    expect(create).not.toHaveBeenCalled()
  })
})
