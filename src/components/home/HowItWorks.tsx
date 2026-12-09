'use client'

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { CalendarCheck, CarFront, ClipboardCheck, KeyRound, Wrench } from 'lucide-react'
import { useRef, useState } from 'react'

import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'

const STEPS = [
  { Icon: CalendarCheck, title: 'Book Your Appointment', text: 'Request a slot online, on WhatsApp or by phone. We call to confirm.' },
  { Icon: KeyRound, title: 'Bring Your Vehicle', text: 'Drive in to the workshop on Ratu Road at your confirmed time.' },
  { Icon: Wrench, title: 'Vehicle Inspection & Service', text: 'We inspect, explain what is needed, and start only after your approval.' },
  { Icon: ClipboardCheck, title: 'Quality Check & Vehicle Delivery', text: 'A final check and test before the car is handed back to you.' },
]

/**
 * Road-line timeline: the road draws itself as you scroll and a car drives
 * through the four steps. Horizontal on desktop, vertical on mobile.
 * Reduced motion: shown complete, no movement.
 */
export function HowItWorks() {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] })
  const progress = useTransform(scrollYProgress, (v) => (reduce ? 1 : v))
  const carPos = useTransform(progress, (v) => `${v * 100}%`)
  const [reached, setReached] = useState(reduce ? STEPS.length : 0)

  useMotionValueEvent(progress, 'change', (v) => {
    // Step i lights up when the car reaches its node (nodes sit at 0, 1/3, 2/3, 1).
    setReached(Math.floor(v * (STEPS.length - 1) + 0.02) + 1)
  })
  const active = reduce ? STEPS.length : reached

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="relative isolate overflow-hidden bg-graphite py-24 sm:py-28 lg:py-36"
    >
      <div aria-hidden="true" className="texture-grid pointer-events-none absolute inset-0 -z-10" />
      <Container>
        <SectionHeading
          id="how-title"
          eyebrow="How it works"
          title="From booking to handover in four steps."
          intro="A simple, predictable process, so you always know where your car is."
        />

        <ol ref={ref} className="relative grid gap-12 pl-16 lg:grid-cols-4 lg:gap-0 lg:pt-24 lg:pl-0">
          {/* Road: vertical (mobile) */}
          <div aria-hidden="true" className="absolute top-2 bottom-2 left-[22px] w-1.5 lg:hidden">
            <svg className="h-full w-full overflow-visible">
              <line x1="50%" y1="0" x2="50%" y2="100%" stroke="var(--color-steel)" strokeWidth="6" />
              <motion.line
                x1="50%"
                y1="0"
                x2="50%"
                y2="100%"
                stroke="var(--color-electric)"
                strokeWidth="2"
                style={{ pathLength: progress }}
              />
            </svg>
            <motion.span
              className="absolute left-1/2 inline-flex size-9 -translate-x-1/2 -translate-y-1/2 rotate-90 items-center justify-center rounded-full border border-electric/60 bg-carbon text-white shadow-glow-soft"
              style={{ top: carPos }}
            >
              <CarFront className="size-4 -rotate-90" />
            </motion.span>
          </div>

          {/* Road: horizontal (desktop) */}
          <div aria-hidden="true" className="absolute top-8 right-[12.5%] left-[12.5%] hidden h-6 lg:block">
            <svg className="absolute inset-x-0 top-1/2 h-1.5 w-full -translate-y-1/2 overflow-visible">
              <line x1="0" y1="50%" x2="100%" y2="50%" stroke="var(--color-steel)" strokeWidth="6" />
              <line x1="0" y1="50%" x2="100%" y2="50%" stroke="var(--color-carbon)" strokeWidth="1" strokeDasharray="6 8" />
              <motion.line
                x1="0"
                y1="50%"
                x2="100%"
                y2="50%"
                stroke="var(--color-electric)"
                strokeWidth="2"
                style={{ pathLength: progress }}
              />
            </svg>
            <motion.span
              className="absolute top-1/2 inline-flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-electric/60 bg-carbon text-white shadow-glow"
              style={{ left: carPos }}
            >
              <CarFront className="size-5" />
            </motion.span>
          </div>

          {STEPS.map(({ Icon, title, text }, i) => {
            const on = i < active
            return (
              <li key={title} className="relative lg:px-4 lg:text-center">
                {/* Node on the road */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-4 -left-[46px] size-3.5 rounded-full border-2 transition-colors duration-500 lg:static lg:mx-auto lg:-mt-[59px] lg:mb-14 lg:block',
                    on ? 'border-electric bg-electric shadow-glow-soft' : 'border-steel bg-graphite',
                  )}
                />
                <span
                  className={cn(
                    'inline-flex size-12 items-center justify-center rounded-(--radius-btn) border transition-colors duration-500',
                    on ? 'border-electric/60 bg-carbon text-electric' : 'border-steel bg-carbon text-muted',
                  )}
                >
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <p className="label mt-6 text-muted">Step {i + 1}</p>
                <h3 className="mt-2 text-body leading-tight">{title}</h3>
                <p className="mt-3 max-w-xs text-small text-mist lg:mx-auto lg:max-w-[16rem]">{text}</p>
              </li>
            )
          })}
        </ol>
      </Container>
    </section>
  )
}
