import { brandCard, OG_SIZE } from '@/lib/og'
import { getServices } from '@/lib/queries'

export const alt = 'Car service at Shreenath Automobiles, Ranchi'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const service = (await getServices()).find((s) => s.slug === slug)
  return brandCard({
    eyebrow: 'Ratu Road, Ranchi',
    title: service ? `${service.title} in Ranchi` : 'Car services in Ranchi',
    footer: 'Book online · The workshop calls you to confirm',
  })
}
