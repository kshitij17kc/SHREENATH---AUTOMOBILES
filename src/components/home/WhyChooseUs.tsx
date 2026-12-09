import {
  CalendarCheck,
  CarFront,
  HeartHandshake,
  MessagesSquare,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react'

import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { pickupInfo } from '@/lib/pickup'
import type { SiteSetting } from '@/payload-types'

const REASONS = [
  {
    Icon: CarFront,
    title: 'Multibrand Vehicle Support',
    text: 'Maruti Suzuki is our main focus, and every other car brand is welcome.',
  },
  {
    Icon: HeartHandshake,
    title: 'Customer-First Service',
    text: 'Your time, budget and safety come first in every decision.',
  },
  {
    Icon: Wrench,
    title: 'Reliable Repairs',
    text: 'Problems are diagnosed properly and fixed to last, not patched.',
  },
  {
    Icon: MessagesSquare,
    title: 'Transparent Communication',
    text: 'You hear what the car needs and the cost before work begins.',
  },
  {
    Icon: CalendarCheck,
    title: 'Convenient Booking',
    text: 'Request a slot online, on WhatsApp or by phone in a minute.',
  },
  {
    Icon: ShieldCheck,
    title: 'Complete Car Care Under One Roof',
    text: 'Servicing, mechanical, electrical, AC, body and paint work together.',
  },
]

/** Asymmetric: sticky heading on the left, numbered reasons on the right (Pickup & Drop only when switched on). */
export function WhyChooseUs({
  settings,
}: {
  settings: Pick<SiteSetting, 'pickupAvailable' | 'pickupDetails'>
}) {
  const pickup = pickupInfo(settings)
  const reasons = pickup
    ? [
        ...REASONS,
        {
          Icon: Truck,
          title: pickup.title,
          text: pickup.details ? `${pickup.text} ${pickup.details}.` : pickup.text,
        },
      ]
    : REASONS
  return (
    <Section
      id="why-choose-us"
      tone="graphite"
      texture="carbon"
      aria-labelledby="why-title"
      containerClassName="grid gap-14 lg:grid-cols-12 lg:gap-16"
    >
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-32">
          <SectionHeading
            id="why-title"
            eyebrow="Why choose us"
            title="Why car owners trust Shreenath Automobiles."
            intro="No inflated claims. Just the way the workshop works, every day."
            spacing=""
          />
        </div>
      </div>
      <ol className="grid gap-px overflow-hidden rounded-(--radius-card) border border-steel bg-steel sm:grid-cols-2 lg:col-span-7">
        {reasons.map(({ Icon, title, text }, i) => (
          <li
            key={title}
            className={`reveal group relative bg-carbon p-6 transition-colors duration-300 hover:bg-graphite-hover sm:p-8 ${reasons.length % 2 === 1 && i === reasons.length - 1 ? 'sm:col-span-2' : ''}`}
          >
            <div className="flex items-center justify-between">
              <Icon className="size-6 text-electric" aria-hidden="true" />
              <span className="tabular font-mono text-small text-muted" aria-hidden="true">
                0{i + 1}
              </span>
            </div>
            <h3 className="mt-8 text-body leading-tight">{title}</h3>
            <p className="mt-3 text-small text-mist">{text}</p>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px scale-x-0 bg-[linear-gradient(90deg,transparent,var(--color-electric),transparent)] transition-transform duration-500 group-hover:scale-x-100"
            />
          </li>
        ))}
      </ol>
    </Section>
  )
}
