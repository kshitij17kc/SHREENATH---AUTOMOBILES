import { brandCard } from '@/lib/og'

export const dynamic = 'force-static'

/** Stable URL for the default social card, used as the business image in JSON-LD. */
export async function GET() {
  return brandCard({
    eyebrow: 'Ratu Road, Ranchi',
    title: 'Your car deserves the best care.',
    footer: 'Multibrand car service & repairs · Maruti Suzuki focus · All brands welcome',
  })
}
