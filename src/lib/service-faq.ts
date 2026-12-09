import type { FaqItem } from '@/components/page/Faq'

/**
 * Honest FAQ answers for service pages: no prices, durations, warranties or
 * claims the workshop has not confirmed. Every answer points to what really
 * happens (inspection → explanation → approval).
 */
export function serviceFaq(serviceTitle: string, slug: string, city: string): FaqItem[] {
  const lower = serviceTitle.toLowerCase()
  const items: FaqItem[] = [
    {
      q: `How much does ${lower} cost?`,
      a: 'We do not publish fixed prices, because the work depends on your car’s model and condition. After inspecting the car we explain what it needs and the estimated cost, and we start only after you agree.',
    },
    {
      q: `How long does ${lower} take?`,
      a: 'It depends on the car and on what the inspection finds. We give you a time estimate before starting and call you if anything changes.',
    },
    {
      q: 'Do you work on my car brand?',
      a: 'Maruti Suzuki is our main focus, and we work on other brands too, including Hyundai, Tata, Mahindra, Honda and Toyota. If you are unsure about your model, call or message us.',
    },
  ]

  if (slug === 'accident-repair' || slug === 'insurance-claim-assistance' || slug === 'denting-and-painting') {
    items.push({
      q: 'Will you help with my insurance claim?',
      a: 'Yes. We help with the paperwork and coordinate with the insurance surveyor. Whether a claim is approved, and for how much, is decided by your insurance company.',
    })
  }

  items.push({
    q: 'How do I book?',
    a: `Use the booking form, send us a WhatsApp message or call. Your request is not confirmed until the workshop calls you back. We are on Ratu Road, ${city}.`,
  })
  return items
}

export const ACCIDENT_FAQ: FaqItem[] = [
  {
    q: 'What should I do right after an accident?',
    a: 'Make sure everyone is safe first. Take photos of the damage and the scene, note the other vehicle’s details if another car was involved, and inform your insurance company. Then call or message us and we will guide you on the next steps.',
  },
  {
    q: 'Will you help with my insurance claim?',
    a: 'Yes. We help with the claim paperwork, coordinate with the insurance surveyor and share the repair estimate. Approval and the claim amount are decided by your insurance company.',
  },
  {
    q: 'How much will the repair cost?',
    a: 'It depends on the damage. We inspect the car, explain what needs repair and give you an estimate before any work starts.',
  },
  {
    q: 'Do you repair all car brands?',
    a: 'Yes. Maruti Suzuki is our main focus, and we repair other brands too.',
  },
]
