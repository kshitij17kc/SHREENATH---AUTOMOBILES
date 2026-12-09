import type { Metadata } from 'next'
import Link from 'next/link'

import { Brands } from '@/components/home/Brands'
import { WhyChooseUs } from '@/components/home/WhyChooseUs'
import { CtaArrow, CtaBand } from '@/components/page/CtaBand'
import { PageHero } from '@/components/page/PageHero'
import { buttonClasses } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'
import { imageFrom } from '@/lib/media'
import { BOOK_HREF } from '@/lib/navigation'
import { WORKSHOP_PLACEHOLDER } from '@/lib/placeholders'
import { getBrands, getGallery, getSiteSettings } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const { city, locality } = settings.address
  return pageMetadata({
    settings,
    title: `About Us: Multibrand Car Workshop on ${locality}, ${city}`,
    description: `${settings.businessName} is a multibrand four-wheeler workshop on ${locality}, ${city}, with a Maruti Suzuki focus. Learn how we work: inspection first, clear explanations, approval before work.`,
    path: '/about',
  })
}

const HOW_WE_WORK = [
  { title: 'We inspect first', text: 'Every job starts with a proper look at the car, not a guess.' },
  { title: 'We explain clearly', text: 'You hear what we found, what we recommend and the estimated cost.' },
  { title: 'You decide', text: 'Work starts only after you approve it. Extra work is discussed first.' },
  { title: 'We check before handover', text: 'A final check and test before the car goes back to you.' },
]

export default async function AboutPage() {
  const [settings, brands, gallery] = await Promise.all([getSiteSettings(), getBrands(), getGallery()])
  const team = gallery.find((g) => g.category === 'mechanics' || g.category === 'service-bays')
  const photo = (team && imageFrom(team.image, { size: 'large', alt: team.altText })) || WORKSHOP_PLACEHOLDER
  const { locality, city } = settings.address

  return (
    <>
      <PageHero
        settings={settings}
        crumbs={[{ name: 'About Us', path: '/about' }]}
        eyebrow={`About ${settings.businessName}`}
        title={
          <>
            More than a workshop. <span className="text-mist">A promise of trust.</span>
          </>
        }
        intro={
          <p>
            A multibrand four-wheeler workshop on {locality}, {city}. Maruti Suzuki is our main focus, and every other car brand is
            welcome.
          </p>
        }
        image={photo}
      />

      <Section tone="carbon" texture="carbon" className="pt-14 sm:pt-16 lg:pt-20" containerClassName="grid gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-6">
          <h2 className="text-title">Who we are</h2>
          <div className="mt-8 flex flex-col gap-5 text-body text-mist">
            <p>
              {settings.businessName} services and repairs cars for families and businesses across {city}. From routine servicing to
              engine work, denting and painting, accident repair and insurance claims, the work is done under one roof, opposite
              Minakshi Cinema on {locality}.
            </p>
            <p>
              Our way of working is simple: treat every customer with respect, be honest about what the car needs, and do the job
              properly. That is what our tagline means.
            </p>
          </div>
          <figure className="mt-10 border-l-2 border-electric pl-5">
            <blockquote>
              <p className="font-display font-wide text-body font-extrabold text-white">{settings.tagline}</p>
              {settings.taglineHindi && (
                <p lang="hi" className="mt-1 font-deva text-body text-mist">
                  {settings.taglineHindi}
                </p>
              )}
            </blockquote>
          </figure>
        </div>
        <div className="lg:col-span-6">
          <h2 className="text-title">How we work</h2>
          <ol className="mt-8 border-t border-steel">
            {HOW_WE_WORK.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-steel py-6">
                <span className="tabular font-mono text-small text-muted" aria-hidden="true">
                  0{i + 1}
                </span>
                <div>
                  <h3 className="text-body leading-tight">{step.title}</h3>
                  <p className="mt-2 text-body text-mist">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <WhyChooseUs settings={settings} />
      <Brands brands={brands} />

      <CtaBand
        settings={settings}
        title="Bring your car to Ratu Road."
        text={`Book a slot online and the workshop will call you to confirm. Or visit us opposite Minakshi Cinema, ${locality}.`}
        action={
          <Link href={BOOK_HREF} className={buttonClasses({ size: 'lg' })}>
            Book a service
            <CtaArrow />
          </Link>
        }
      />
    </>
  )
}
