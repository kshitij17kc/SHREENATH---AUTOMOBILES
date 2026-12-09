import type { Metadata } from 'next'

import { LegalBody, type LegalSection } from '@/components/page/LegalBody'
import { PageHero } from '@/components/page/PageHero'
import { getSiteSettings } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { formatAddress, formatPhone, mailHref } from '@/lib/site'

const UPDATED = '8 December 2026'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return pageMetadata({
    settings,
    title: 'Privacy Policy',
    description: `How ${settings.businessName} collects, uses and protects the details you share when you book a service or contact us.`,
    path: '/privacy-policy',
  })
}

export default async function PrivacyPage() {
  const s = await getSiteSettings()
  const contact = (
    <>
      <a href={mailHref(s.email, 'Privacy request')}>{s.email}</a> or {formatPhone(s.phonePrimary)}
    </>
  )
  const sections: LegalSection[] = [
    {
      id: 'who-we-are',
      title: 'Who we are',
      body: (
        <p>
          This website is run by <strong>{s.businessName}</strong>, a car workshop at {formatAddress(s.address)}. In this policy,
          &ldquo;we&rdquo; and &ldquo;us&rdquo; mean {s.businessName}. We follow the Digital Personal Data Protection Act, 2023 and other
          applicable Indian law.
        </p>
      ),
    },
    {
      id: 'what-we-collect',
      title: 'What we collect',
      body: (
        <>
          <p>We only collect what you choose to give us through the booking and contact forms:</p>
          <ul>
            <li>Your name and mobile number</li>
            <li>Car details: brand, model and (optionally) registration number</li>
            <li>The service, preferred date and time, and any description of the problem</li>
            <li>For contact messages: your message and, optionally, your email address</li>
          </ul>
          <p>
            To protect the forms from abuse, our server briefly uses your IP address for rate limiting and spam checks. We do not
            build profiles or sell any data.
          </p>
        </>
      ),
    },
    {
      id: 'how-we-use-it',
      title: 'How we use it',
      body: (
        <ul>
          <li>To call or message you about your booking request or enquiry</li>
          <li>To prepare for and carry out work on your car, and keep a record of it</li>
          <li>To help with an insurance claim, only when you ask us to</li>
        </ul>
      ),
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp and phone',
      body: (
        <p>
          When you tap a WhatsApp button, WhatsApp opens with a prefilled message that you can edit before sending. Nothing is sent
          until you press send. Messages on WhatsApp are handled under WhatsApp&rsquo;s own privacy policy.
        </p>
      ),
    },
    {
      id: 'sharing',
      title: 'Who we share it with',
      body: (
        <>
          <p>We do not sell or rent your details. We share them only:</p>
          <ul>
            <li>With service providers that host this website and its database, solely to run the site</li>
            <li>With your insurance company or surveyor, when you ask us to help with a claim</li>
            <li>When the law requires it</li>
          </ul>
        </>
      ),
    },
    {
      id: 'cookies',
      title: 'Cookies and analytics',
      body: (
        <p>
          The public website does not use advertising cookies. If we turn on website analytics in the future, it will only run after
          you accept it in the cookie banner, and you can decline.
        </p>
      ),
    },
    {
      id: 'retention',
      title: 'How long we keep it',
      body: (
        <p>
          We keep booking and enquiry details for as long as we need them to serve you and keep reasonable service records, and then
          delete them. You can ask us to delete your details sooner.
        </p>
      ),
    },
    {
      id: 'your-rights',
      title: 'Your rights',
      body: (
        <p>
          You can ask to see, correct or delete the details we hold about you, or withdraw your consent. Contact us at {contact} and we
          will respond within a reasonable time.
        </p>
      ),
    },
    {
      id: 'changes',
      title: 'Changes to this policy',
      body: <p>If we change this policy, we will update this page and the date at the top.</p>,
    },
  ]

  return (
    <>
      <PageHero
        settings={s}
        crumbs={[{ name: 'Privacy Policy', path: '/privacy-policy' }]}
        eyebrow="Legal"
        title="Privacy policy"
        intro={<p>Plain-language explanation of what we collect when you book a service or contact us, and why.</p>}
      />
      <LegalBody sections={sections} updated={UPDATED} />
    </>
  )
}
