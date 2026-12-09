import { MessageSquareQuote } from 'lucide-react'

import { GoogleIcon } from '@/components/icons/BrandIcons'
import { ButtonLink } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { SiteSetting, Testimonial } from '@/payload-types'

import { TestimonialCarousel } from './TestimonialCarousel'

/**
 * Only genuine reviews entered in admin. Until then: an honest empty state.
 * Review button: the Google review link if set, otherwise the Business Profile.
 */
export function Testimonials({ items, settings }: { items: Testimonial[]; settings: SiteSetting }) {
  const reviewLink = settings.googleReviewUrl
    ? { href: settings.googleReviewUrl, label: 'Leave a Google Review' }
    : settings.googleBusinessProfileUrl
      ? { href: settings.googleBusinessProfileUrl, label: 'View us on Google' }
      : null

  return (
    <Section id="reviews" tone="graphite" texture="carbon" aria-labelledby="reviews-title">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading
          id="reviews-title"
          eyebrow="Reviews"
          title="What customers say."
          intro="Only genuine reviews from real customers are shown here."
          spacing=""
        />
        {reviewLink && (
          <ButtonLink href={reviewLink.href} variant="secondary" external className="shrink-0 self-start lg:self-end">
            <GoogleIcon className="size-4" />
            {reviewLink.label}
            <span className="sr-only">(opens in a new tab)</span>
          </ButtonLink>
        )}
      </div>

      <div className="mt-14 sm:mt-20">
        {items.length > 0 ? (
          <TestimonialCarousel items={items.map(({ id, name, text, sourceLink }) => ({ id, name, text, sourceLink: sourceLink ?? null }))} />
        ) : (
          <div className="flex flex-col items-start gap-5 rounded-(--radius-card) border border-dashed border-steel bg-carbon/60 p-8 sm:flex-row sm:items-center sm:p-12">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-(--radius-btn) border border-steel bg-graphite">
              <MessageSquareQuote className="size-6 text-electric" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-body leading-tight">No reviews published here yet</h3>
              <p className="mt-2 max-w-2xl text-small text-mist">
                We would rather show nothing than show made-up praise. Customer reviews will appear here as they are added.
                {reviewLink && ' Visited us already? We would value your honest review on Google.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </Section>
  )
}
