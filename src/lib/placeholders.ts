import type { Service } from '@/payload-types'

import { imageFrom, type ImageData } from './media'

/** Placeholder art per service until a real photo is uploaded on the service in admin. */
export function servicePlaceholder(s: Pick<Service, 'slug' | 'title'>): ImageData {
  const body = ['denting-and-painting', 'accident-repair', 'insurance-claim-assistance'].includes(s.slug)
  const exterior = s.slug === 'car-washing-and-cleaning'
  return {
    src: body ? '/images/repair-after-placeholder.svg' : exterior ? '/images/hero-car.svg' : '/images/workshop-bay.svg',
    alt: `Placeholder illustration for ${s.title}. A workshop photo will replace it.`,
    width: 1600,
    height: 1200,
  }
}

/** Uploaded service photo, or the placeholder. */
export function serviceImage(s: Service): ImageData {
  return imageFrom(s.image, { size: 'large', alt: `${s.title} at the workshop` }) ?? servicePlaceholder(s)
}

export const WORKSHOP_PLACEHOLDER: ImageData = {
  src: '/images/workshop-bay.svg',
  alt: 'Placeholder illustration of a car in a service bay. A photo of the workshop will replace it.',
  width: 1600,
  height: 1200,
}
