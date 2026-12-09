import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * Booking + enquiry Server Actions end to end, with the Payload client mocked:
 * valid, invalid, honeypot, rate limit, and booking with / without pickup.
 */
const find = vi.fn()
const create = vi.fn()
const findGlobal = vi.fn()
let ip = '192.0.2.1'

vi.mock('server-only', () => ({}))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': ip }) }))
vi.mock('@/lib/payload', () => ({ getPayloadClient: async () => ({ find, create, findGlobal }) }))

const { submitBooking, submitEnquiry } = await import('@/app/(frontend)/actions')
const { addDays, todayInIndia } = await import('@/lib/dates')
const { IDLE, HONEYPOT_FIELD } = await import('@/lib/forms')
const { resetMemoryRateLimits } = await import('@/lib/rate-limit-core')

const toForm = (values: Record<string, string>) => {
  const fd = new FormData()
  for (const [k, v] of Object.entries(values)) fd.set(k, v)
  return fd
}
const booking = (o: Record<string, string> = {}) =>
  toForm({
    name: 'Asha Devi',
    mobile: '7667398584',
    carBrand: 'Hyundai',
    carModel: 'i20',
    service: 'general-car-servicing',
    preferredDate: addDays(todayInIndia(), 1),
    preferredTime: 'evening',
    ...o,
  })
const enquiry = (o: Record<string, string> = {}) =>
  toForm({
    name: 'Asha Devi',
    mobile: '+91 76673 98584',
    email: '',
    message: 'Do you service CNG cars?',
    ...o,
  })

let n = 0
beforeEach(() => {
  ip = `192.0.2.${++n}`
  resetMemoryRateLimits()
  process.env.DATABASE_URI = 'postgres://mock'
  find.mockReset().mockResolvedValue({ docs: [{ id: 3, slug: 'general-car-servicing' }] })
  create.mockReset().mockResolvedValue({ id: 77 })
  findGlobal.mockReset().mockResolvedValue({ pickupAvailable: true })
})

describe('submitEnquiry', () => {
  it('saves a valid enquiry as "new" with a normalised mobile', async () => {
    expect(await submitEnquiry(IDLE, enquiry())).toEqual({ status: 'success', reference: '77' })
    expect(create).toHaveBeenCalledWith({
      collection: 'enquiries',
      data: {
        name: 'Asha Devi',
        mobile: '7667398584',
        email: undefined,
        message: 'Do you service CNG cars?',
        status: 'new',
      },
    })
  })

  it('returns field errors for invalid input and saves nothing', async () => {
    const r = await submitEnquiry(
      IDLE,
      enquiry({ mobile: '12345', email: 'not-an-email', message: 'hi' }),
    )
    expect(r.status).toBe('invalid')
    expect(r.status === 'invalid' && Object.keys(r.fieldErrors).sort()).toEqual([
      'email',
      'message',
      'mobile',
    ])
    expect(create).not.toHaveBeenCalled()
  })

  it('quietly "succeeds" for bots that fill the honeypot, saving nothing', async () => {
    expect(await submitEnquiry(IDLE, enquiry({ [HONEYPOT_FIELD]: 'http://spam.example' }))).toEqual(
      { status: 'success' },
    )
    expect(create).not.toHaveBeenCalled()
  })

  it('allows 5 messages per connection in 10 minutes, then refuses', async () => {
    for (let i = 0; i < 5; i++)
      expect((await submitEnquiry(IDLE, enquiry())).status).toBe('success')
    const sixth = await submitEnquiry(IDLE, enquiry())
    expect(sixth).toMatchObject({
      status: 'error',
      message: expect.stringContaining('Too many requests'),
    })
    expect(create).toHaveBeenCalledTimes(5)
  })

  it('reports a friendly error (no internals) when the database fails', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    create.mockRejectedValueOnce(new Error('connection refused at 10.0.0.1:5432'))
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const r = await submitEnquiry(IDLE, enquiry())
    expect(r.status).toBe('error')
    expect(r.status === 'error' && r.message).not.toMatch(/connection|5432|Developer note/)
    errSpy.mockRestore()
    vi.unstubAllEnvs()
  })
})

describe('submitBooking', () => {
  it('saves a booking without pickup as pending', async () => {
    expect(await submitBooking(IDLE, booking())).toEqual({ status: 'success', reference: '77' })
    expect(create.mock.calls[0][0].data).toMatchObject({
      status: 'pending',
      service: 3,
      pickupRequested: false,
      dropRequested: false,
    })
  })

  it('saves a booking with pickup details', async () => {
    await submitBooking(
      IDLE,
      booking({
        pickupRequested: 'true',
        pickupAddress: 'Flat 4B, Kanke Road',
        pickupArea: 'Kanke',
        dropRequested: 'true',
      }),
    )
    expect(create.mock.calls[0][0].data).toMatchObject({
      pickupRequested: true,
      pickupAddress: 'Flat 4B, Kanke Road',
      pickupArea: 'Kanke',
      dropRequested: true,
    })
  })

  it('rejects invalid input, including pickup on without an address', async () => {
    const r = await submitBooking(IDLE, booking({ mobile: '000', pickupRequested: 'true' }))
    expect(r.status === 'invalid' && r.fieldErrors).toMatchObject({
      mobile: expect.any(String),
      pickupAddress: expect.any(String),
      pickupArea: expect.any(String),
    })
    expect(create).not.toHaveBeenCalled()
  })

  it('ignores honeypot submissions (with or without pickup)', async () => {
    for (const extra of <Record<string, string>[]>[
      {},
      { pickupRequested: 'true', pickupAddress: 'House 3, Main Road', pickupArea: 'Lalpur' },
    ]) {
      expect(await submitBooking(IDLE, booking({ ...extra, [HONEYPOT_FIELD]: 'bot' }))).toEqual({
        status: 'success',
      })
    }
    expect(create).not.toHaveBeenCalled()
  })

  it('allows 5 booking requests per connection in 10 minutes, then refuses', async () => {
    for (let i = 0; i < 5; i++)
      expect((await submitBooking(IDLE, booking())).status).toBe('success')
    expect(await submitBooking(IDLE, booking())).toMatchObject({
      status: 'error',
      message: expect.stringContaining('Too many'),
    })
    expect(create).toHaveBeenCalledTimes(5)
  })

  it('never says "confirmed" on success', async () => {
    const { BOOKING_SUCCESS_MESSAGE } = await import('@/lib/constants')
    expect(BOOKING_SUCCESS_MESSAGE).toBe(
      'Request received. The workshop will contact you to confirm.',
    )
  })
})
