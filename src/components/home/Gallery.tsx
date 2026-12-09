import { Camera, MapPin } from 'lucide-react'

import { ButtonLink } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { GALLERY_CATEGORIES } from '@/lib/constants'
import { imageFrom } from '@/lib/media'
import type { Gallery as GalleryDoc, SiteSetting } from '@/payload-types'

import { GalleryGrid, type GalleryItem } from './GalleryGrid'

export function toGalleryItems(docs: GalleryDoc[]): GalleryItem[] {
  const items: GalleryItem[] = []
  for (const d of docs) {
    const label = GALLERY_CATEGORIES.find((c) => c.value === d.category)?.label ?? d.category
    if (d.category === 'before-after') {
      const before = imageFrom(d.beforeImage, { size: 'large', alt: `Before: ${d.altText}` })
      const after = imageFrom(d.afterImage, { size: 'large', alt: `After: ${d.altText}` })
      if (before && after) items.push({ id: d.id, category: d.category, categoryLabel: label, caption: d.caption ?? null, image: after, before })
    } else {
      const image = imageFrom(d.image, { size: 'large', alt: d.altText })
      if (image) items.push({ id: d.id, category: d.category, categoryLabel: label, caption: d.caption ?? null, image })
    }
  }
  return items
}

export function Gallery({ items, settings, showHeading = true }: { items: GalleryItem[]; settings: SiteSetting; showHeading?: boolean }) {
  return (
    <Section id="gallery" tone="carbon" texture="grid" className={showHeading ? undefined : 'pt-14 sm:pt-16 lg:pt-20'} aria-labelledby={showHeading ? 'gallery-title' : undefined} aria-label={showHeading ? undefined : 'Photos'}>
      {showHeading && <SectionHeading
        id="gallery-title"
        eyebrow="Gallery"
        title="Inside the workshop."
        intro="Real photos of the workshop, the team and the work. No stock images."
      />}
      {items.length > 0 ? (
        <GalleryGrid items={items} />
      ) : (
        <div className="relative flex flex-col items-start gap-6 overflow-hidden rounded-(--radius-card) border border-dashed border-steel bg-graphite/60 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
          <div className="flex gap-5">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-(--radius-btn) border border-steel bg-carbon">
              <Camera className="size-6 text-electric" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-body leading-tight">Photos are on their way</h3>
              <p className="mt-2 max-w-xl text-small text-mist">
                We are photographing the workshop and recent work. Until then, you are welcome to visit us on{' '}
                {settings.address.locality}, {settings.address.city}.
              </p>
            </div>
          </div>
          {settings.directionsUrl && (
            <ButtonLink href={settings.directionsUrl} variant="secondary" external className="shrink-0">
              <MapPin className="size-4" aria-hidden="true" />
              Get Directions
              <span className="sr-only">(opens Google Maps in a new tab)</span>
            </ButtonLink>
          )}
        </div>
      )}
    </Section>
  )
}
