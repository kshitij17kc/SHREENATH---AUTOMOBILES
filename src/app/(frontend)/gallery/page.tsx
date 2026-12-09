import type { Metadata } from 'next'

import { Gallery, toGalleryItems } from '@/components/home/Gallery'
import { PageHero } from '@/components/page/PageHero'
import { getGallery, getSiteSettings } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const { city, locality } = settings.address
  return pageMetadata({
    settings,
    title: `Gallery: Inside Our Car Workshop in ${city}`,
    description: `Photos of ${settings.businessName} on ${locality}, ${city}: the workshop, service bays, our mechanics and before/after repairs.`,
    path: '/gallery',
  })
}

export default async function GalleryPage() {
  const [settings, gallery] = await Promise.all([getSiteSettings(), getGallery()])
  return (
    <>
      <PageHero
        settings={settings}
        crumbs={[{ name: 'Gallery', path: '/gallery' }]}
        eyebrow="Gallery"
        title={
          <>
            Inside the workshop<span className="text-mist">.</span>
          </>
        }
        intro={<p>Real photos of the workshop, the team and the work. No stock images.</p>}
      />
      <Gallery items={toGalleryItems(gallery)} settings={settings} showHeading={false} />
    </>
  )
}
