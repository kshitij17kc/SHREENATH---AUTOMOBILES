import { describe, expect, it } from 'vitest'

/**
 * Against a running site: the public cannot create bookings or enquiries
 * through REST or GraphQL, cannot read them, and cannot export CSV.
 * Runs only when LIVE_BASE_URL is set, e.g.
 *   LIVE_BASE_URL=http://localhost:3000 npx vitest run tests/live-access.test.ts
 */
const BASE = process.env.LIVE_BASE_URL?.replace(/\/$/, '')

const json = (body: unknown) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

describe.skipIf(!BASE)('live access control', () => {
  const booking = {
    name: 'Probe',
    mobile: '9031770186',
    carBrand: 'Maruti Suzuki',
    carModel: 'Alto',
    service: 1,
    preferredDate: '2026-12-20T06:30:00.000Z',
    preferredTime: 'morning',
    status: 'pending',
  }

  it.each(['bookings', 'enquiries'])(
    'REST: anonymous create and list of %s are refused',
    async (c) => {
      const body =
        c === 'bookings'
          ? booking
          : { name: 'Probe', mobile: '9031770186', message: 'probe message', status: 'new' }
      expect((await fetch(`${BASE}/api/${c}`, json(body))).status).toBe(403)
      expect((await fetch(`${BASE}/api/${c}`)).status).toBe(403)
    },
  )

  it.each([
    [
      'createBooking',
      'data:{name:"Probe",mobile:"9031770186",carBrand:"a",carModel:"b",service:1,preferredDate:"2026-12-20",preferredTime:morning,status:pending}',
    ],
    ['createEnquiry', 'data:{name:"Probe",mobile:"9031770186",message:"probe message",status:new}'],
  ])('GraphQL: anonymous %s is forbidden', async (mutation, args) => {
    const res = await fetch(
      `${BASE}/api/graphql`,
      json({ query: `mutation{${mutation}(${args}){id}}` }),
    )
    const body = (await res.json()) as {
      errors?: { message: string; extensions?: { statusCode?: number } }[]
      data?: Record<string, unknown>
    }
    expect(body.data?.[mutation] ?? null).toBeNull()
    expect(body.errors?.[0]?.extensions?.statusCode).toBe(403)
  })

  it('CSV export requires an admin session', async () => {
    expect((await fetch(`${BASE}/api/bookings/export-csv`)).status).toBe(401)
  })

  it('public settings never expose secrets', async () => {
    const text = await (await fetch(`${BASE}/api/globals/site-settings`)).text()
    expect(text).not.toMatch(
      /PAYLOAD_SECRET|postgres(ql)?:\/\/|TURNSTILE_SECRET|UPSTASH_REDIS_REST_TOKEN|password/i,
    )
  })
})
