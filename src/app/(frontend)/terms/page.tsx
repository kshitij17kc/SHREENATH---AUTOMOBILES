import type { Metadata } from 'next'

import { LegalBody, type LegalSection } from '@/components/page/LegalBody'
import { PageHero } from '@/components/page/PageHero'
import { DEALER_DISCLAIMER } from '@/lib/constants'
import { getSiteSettings } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { formatPhone, mailHref } from '@/lib/site'

const UPDATED = '8 December 2026'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return pageMetadata({
    settings,
    title: 'Terms of Service',
    description: `Terms for using the ${settings.businessName} website and for booking requests, estimates and repairs at the workshop.`,
    path: '/terms',
  })
}

export default async function TermsPage() {
  const s = await getSiteSettings()
  const sections: LegalSection[] = [
    {
      id: 'about',
      title: 'About these terms',
      body: (
        <p>
          These terms apply to this website and to service requests made through it. By using the site or sending a request, you agree
          to them. {DEALER_DISCLAIMER} Brand names are used only to describe the cars we work on.
        </p>
      ),
    },
    {
      id: 'requests',
      title: 'Booking requests',
      body: (
        <>
          <p>
            A booking made on this website is a <strong>request</strong>, not a confirmed appointment. The workshop will contact you to
            confirm the date and time. A slot is confirmed only when we tell you so.
          </p>
          <p>Please give accurate contact and car details so we can reach you and prepare for the job.</p>
        </>
      ),
    },
    {
      id: 'estimates',
      title: 'Inspection, estimates and approval',
      body: (
        <ul>
          <li>We inspect the car and explain the work needed and the estimated cost before starting.</li>
          <li>Work begins only after you approve it. If we find something else during the job, we contact you before doing extra work.</li>
          <li>Estimates can change if hidden problems are found; we will tell you before going ahead.</li>
        </ul>
      ),
    },
    {
      id: 'customer',
      title: 'Your responsibilities',
      body: (
        <ul>
          <li>Remove valuables and personal items from the car before handing it over.</li>
          <li>Tell us about any known problems, warning lights or previous repairs.</li>
          <li>Collect the car within a reasonable time after we tell you it is ready.</li>
        </ul>
      ),
    },
    {
      id: 'payment',
      title: 'Payment',
      body: <p>Payment for approved work is due when you collect the car, unless agreed otherwise in writing. You will receive a bill listing the work and parts.</p>,
    },
    {
      id: 'insurance',
      title: 'Insurance claims',
      body: (
        <p>
          We help with claim paperwork and coordinate with the surveyor, but your insurance company decides whether a claim is approved
          and how much it pays. Any amount not covered by the insurer (such as depreciation or the compulsory deductible) is payable by
          you.
        </p>
      ),
    },
    {
      id: 'website',
      title: 'Using this website',
      body: (
        <p>
          We try to keep the information on this site accurate and up to date, but it is general information, not a quote. Prices and
          availability are confirmed only after inspection.
        </p>
      ),
    },
    {
      id: 'liability',
      title: 'Liability',
      body: (
        <p>
          We take care with every car in our workshop. Nothing in these terms limits your rights as a consumer under Indian law,
          including the Consumer Protection Act, 2019.
        </p>
      ),
    },
    {
      id: 'law',
      title: 'Governing law and contact',
      body: (
        <p>
          These terms are governed by the laws of India, and courts in {s.address.city}, {s.address.state} have jurisdiction. Questions?
          Email <a href={mailHref(s.email, 'Question about terms')}>{s.email}</a> or call {formatPhone(s.phonePrimary)}.
        </p>
      ),
    },
  ]

  return (
    <>
      <PageHero
        settings={s}
        crumbs={[{ name: 'Terms of Service', path: '/terms' }]}
        eyebrow="Legal"
        title="Terms of service"
        intro={<p>How booking requests, estimates and repairs work at {s.businessName}.</p>}
      />
      <LegalBody sections={sections} updated={UPDATED} />
    </>
  )
}
