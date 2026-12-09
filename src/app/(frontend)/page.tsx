import type { Metadata } from 'next'

import { About } from '@/components/home/About'
import { AccidentRepair, PLACEHOLDER_PAIR, type BeforeAfterPair } from '@/components/home/AccidentRepair'
import { Booking } from '@/components/home/Booking'
import { Brands } from '@/components/home/Brands'
import { Contact } from '@/components/home/Contact'
import { Gallery, toGalleryItems } from '@/components/home/Gallery'
import { Hero } from '@/components/home/Hero'
import { Highlights } from '@/components/home/Highlights'
import { HowItWorks } from '@/components/home/HowItWorks'
import { Services } from '@/components/home/Services'
import { Testimonials } from '@/components/home/Testimonials'
import { WhyChooseUs } from '@/components/home/WhyChooseUs'
import { imageFrom } from '@/lib/media'
import { getBrands, getGallery, getServices, getSiteSettings, getTestimonials } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { turnstileEnabled } from '@/lib/turnstile'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return pageMetadata({
    settings,
    title: `${settings.businessName} | Multibrand Car Workshop in Ratu Road, Ranchi`,
    absolute: true,
    description: settings.defaultMetaDescription ?? settings.shortDescription,
    path: '/',
  })
}

/** Homepage: every section reads its content from Payload (seeded defaults if the database is down). */
export default async function HomePage() {
  const [settings, services, brands, gallery, testimonials] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getBrands(),
    getGallery(),
    getTestimonials(),
  ])

  const galleryItems = toGalleryItems(gallery)
  const turnstileSiteKey = turnstileEnabled() ? (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY as string) : null

  // Real photos from the gallery when uploaded; clearly labelled placeholders otherwise.
  const teamPhoto = gallery.find((g) => g.category === 'mechanics' || g.category === 'service-bays')
  const aboutPhoto = teamPhoto ? imageFrom(teamPhoto.image, { size: 'large', alt: teamPhoto.altText }) : null
  const ba = galleryItems.find((g) => g.before)
  const pair: BeforeAfterPair =
    ba && ba.before ? { before: ba.before, after: ba.image, label: ba.caption || ba.image.alt.replace(/^After: /, ''), isPlaceholder: false } : PLACEHOLDER_PAIR

  return (
    <>
      <Hero settings={settings} />
      <Highlights />
      <About settings={settings} photo={aboutPhoto} />
      <Services services={services} settings={settings} />
      <WhyChooseUs settings={settings} />
      <Brands brands={brands} />
      <HowItWorks />
      <AccidentRepair settings={settings} pair={pair} />
      <Gallery items={galleryItems} settings={settings} />
      <Testimonials items={testimonials} settings={settings} />
      <Booking settings={settings} services={services} brands={brands} turnstileSiteKey={turnstileSiteKey} />
      <Contact settings={settings} turnstileSiteKey={turnstileSiteKey} />
    </>
  )
}
