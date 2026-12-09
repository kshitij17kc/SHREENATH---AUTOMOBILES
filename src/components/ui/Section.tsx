import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { Container } from './Container'

/**
 * carbon: default dark section · graphite: raised dark band ·
 * paper: occasional light section (booking, contact) for rhythm.
 */
export type SectionTone = 'carbon' | 'graphite' | 'paper'

type SectionProps = HTMLAttributes<HTMLElement> & {
  tone?: SectionTone
  /** Faint CSS texture on dark sections. */
  texture?: 'none' | 'grid' | 'carbon'
  /** Render children without the default Container. */
  bleed?: boolean
  containerClassName?: string
}

const toneClasses: Record<SectionTone, string> = {
  carbon: 'bg-carbon text-mist',
  graphite: 'bg-graphite text-mist',
  paper: 'on-light bg-paper text-ink',
}

export function Section({
  tone = 'carbon',
  texture = 'none',
  bleed,
  className,
  containerClassName,
  children,
  ...rest
}: SectionProps) {
  return (
    <section className={cn('relative isolate overflow-hidden py-24 sm:py-28 lg:py-36', toneClasses[tone], className)} {...rest}>
      {texture !== 'none' && tone !== 'paper' && (
        <div
          aria-hidden="true"
          className={cn('pointer-events-none absolute inset-0 -z-10', texture === 'grid' ? 'texture-grid' : 'texture-carbon')}
        />
      )}
      {bleed ? children : <Container className={containerClassName}>{children}</Container>}
    </section>
  )
}
