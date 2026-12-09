import { BadgeCheck, CarFront, Eye, HeartHandshake } from 'lucide-react'

import { Container } from '@/components/ui/Container'

const HIGHLIGHTS = [
  { Icon: CarFront, title: 'Multibrand Car Expertise', text: 'Maruti Suzuki and every other make, under one roof.' },
  { Icon: BadgeCheck, title: 'Professional Workmanship', text: 'Careful, skilled work on every job, big or small.' },
  { Icon: Eye, title: 'Transparent Service', text: 'Clear explanations and approval before extra work.' },
  { Icon: HeartHandshake, title: 'Customer-First Approach', text: 'Here every customer is treated with respect.' },
]

/** Four short promises directly under the hero. Deliberately no numbers. */
export function Highlights() {
  return (
    <section aria-label="Highlights" className="relative border-y border-steel bg-graphite">
      {/* 1px steel grid lines come from the gap over a steel background */}
      <Container>
        <ul className="grid gap-px bg-steel sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map(({ Icon, title, text }, i) => (
            <li
              key={title}
              className="reveal flex gap-5 bg-graphite px-1 py-8 sm:px-6 sm:py-10 lg:px-8"
            >
              <span className="tabular font-mono text-small text-muted" aria-hidden="true">
                0{i + 1}
              </span>
              <div>
                <Icon className="size-6 text-electric" aria-hidden="true" />
                <h2 className="mt-4 font-display text-body leading-tight text-white">{title}</h2>
                <p className="mt-2 text-small text-mist">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
