import { brandCard, OG_SIZE } from '@/lib/og'

export const alt = 'Shreenath Automobiles: multibrand car workshop on Ratu Road, Ranchi'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return brandCard({
    eyebrow: 'Ratu Road, Ranchi',
    title: 'Your car deserves the best care.',
    footer: 'Multibrand car service & repairs · Maruti Suzuki focus · All brands welcome',
  })
}
