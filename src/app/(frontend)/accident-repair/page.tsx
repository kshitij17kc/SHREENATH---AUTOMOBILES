import type { Metadata } from 'next'

import { AccidentRepair, PLACEHOLDER_PAIR, type BeforeAfterPair } from '@/components/home/AccidentRepair'
import { BookServiceLink } from '@/components/home/BookServiceLink'
import { toGalleryItems } from '@/components/home/Gallery'
import { CtaArrow, CtaBand } from '@/components/page/CtaBand'
import { Faq } from '@/components/page/Faq'
import { PageHero } from '@/components/page/PageHero'
import { buttonClasses } from '@/components/ui/Button'
import { getGallery, getSiteSettings } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { ACCIDENT_FAQ } from '@/lib/service-faq'
import { telHref } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const { city, locality } = settings.address
  return pageMetadata({
    settings,
    title: `Accident Repair in ${city}: Bodywork, Painting & Insurance Claims`,
    description: `Accident repair at ${settings.businessName}, ${locality}, ${city}: damage inspection, denting, painting, insurance claim assistance and regular updates. All car brands.`,
    path: '/accident-repair',
  })
}

export default async function AccidentRepairPage() {
  const [settings, gallery] = await Promise.all([getSiteSettings(), getGallery()])
  const ba = toGalleryItems(gallery).find((g) => g.before)
  const pair: BeforeAfterPair =
    ba && ba.before ? { before: ba.before, after: ba.image, label: ba.caption || ba.image.alt.replace(/^After: /, ''), isPlaceholder: false } : PLACEHOLDER_PAIR

  return (
    <>
      <PageHero
        settings={settings}
        crumbs={[{ name: 'Accident Repair', path: '/accident-repair' }]}
        eyebrow="Accident repair"
        title={
          <>
            Accident repair <span className="text-mist">in {settings.address.city}</span>
          </>
        }
        intro={<p>From the first inspection to handing the car back, including help with your insurance claim. Call us first if you are unsure what to do.</p>}
        actions={
          <>
            <BookServiceLink serviceSlug="accident-repair" source="website-accident" className={buttonClasses({ size: 'lg' })}>
              Get Accident Repair Assistance
              <CtaArrow />
            </BookServiceLink>
            <a href={telHref(settings.phonePrimary)} className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-white underline decoration-steel underline-offset-[6px] hover:decoration-white">
              Or call the workshop <span aria-hidden="true">→</span>
            </a>
          </>
        }
      />
      <AccidentRepair settings={settings} pair={pair} />
      <Faq items={ACCIDENT_FAQ} title="After an accident" />
      <CtaBand
        settings={settings}
        title="Get your car back on the road."
        text="Send a request and the workshop will call you back to arrange an inspection."
        action={
          <BookServiceLink serviceSlug="accident-repair" source="website-accident" className={buttonClasses({ size: 'lg' })}>
            Get Accident Repair Assistance
            <CtaArrow />
          </BookServiceLink>
        }
      />
    </>
  )
}
