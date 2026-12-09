import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * Runs the real booking Server Action with the Payload client mocked, to prove
 * the full path: validation → honeypot → rate limit → service lookup → create
 * with status "pending". (The live database test needs DATABASE_URI.)
 */
const find = vi.fn()
const create = vi.fn()

vi.mock('server-only', () => ({}))
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': `203.0.113.${Math.floor(Math.random() * 250)}` }) }))
vi.mock('@/lib/payload', () => ({ getPayloadClient: async () => ({ find, create }) }))

const { submitBooking } = await import('@/app/(frontend)/actions')
const { addDays, todayInIndia } = await import('@/lib/dates')
const { IDLE } = await import('@/lib/forms')

function form(overrides: Record<string, string> = {}) {
  const fd = new FormData()
  const values: Record<string, string> = {
    name: 'Test Customer',
    mobile: '9031770186',
    carBrand: 'Maruti Suzuki',
    carModel: 'Swift',
    registration: 'JH01AB1234',
    service: 'general-car-servicing',
    preferredDate: addDays(todayInIndia(), 2),
    preferredTime: 'morning',
    description: 'Test booking',
    source: 'website',
    company_website: '',
    ...overrides,
  }
  for (const [k, v] of Object.entries(values)) fd.set(k, v)
  return fd
}

describe('submitBooking', () => {
  beforeEach(() => {
    find.mockReset().mockResolvedValue({ docs: [{ id: 7, slug: 'general-car-servicing' }] })
    create.mockReset().mockResolvedValue({ id: 101 })
    process.env.DATABASE_URI = 'postgres://mock'
  })

  it('creates a pending booking linked to the service and returns its number', async () => {
    const result = await submitBooking(IDLE, form())
    expect(result).toEqual({ status: 'success', reference: '101' })
    expect(find).toHaveBeenCalledWith(expect.objectContaining({ collection: 'services', overrideAccess: false }))
    const arg = create.mock.calls[0][0]
    expect(arg.collection).toBe('bookings')
    expect(arg.data).toMatchObject({
      name: 'Test Customer',
      mobile: '9031770186',
      service: 7,
      status: 'pending',
      source: 'website',
      registration: 'JH01AB1234',
    })
    // Stored at midday IST so the date never shifts.
    expect(arg.data.preferredDate).toMatch(/T06:30:00\.000Z$/)
  })

  it('explains a missing DATABASE_URI with a developer note only in development', async () => {
    delete process.env.DATABASE_URI
    vi.stubEnv('NODE_ENV', 'development')
    const dev = await submitBooking(IDLE, form())
    expect(dev).toMatchObject({ status: 'error', message: expect.stringContaining('Developer note') })
    expect(create).not.toHaveBeenCalled()

    vi.stubEnv('NODE_ENV', 'production')
    const prod = await submitBooking(IDLE, form())
    expect(prod.status).toBe('error')
    expect(prod.status === 'error' && prod.message).not.toContain('Developer note')
    vi.unstubAllEnvs()
  })

  it('saves nothing for bots that fill the honeypot', async () => {
    expect(await submitBooking(IDLE, form({ company_website: 'spam.example' }))).toEqual({ status: 'success' })
    expect(create).not.toHaveBeenCalled()
  })

  it('returns field errors for invalid input without touching the database', async () => {
    const result = await submitBooking(IDLE, form({ mobile: '123' }))
    expect(result.status).toBe('invalid')
    expect(find).not.toHaveBeenCalled()
  })

  it('rejects hidden or unknown services', async () => {
    find.mockResolvedValue({ docs: [] })
    const result = await submitBooking(IDLE, form())
    expect(result).toMatchObject({ status: 'invalid', fieldErrors: { service: expect.any(String) } })
  })
})
