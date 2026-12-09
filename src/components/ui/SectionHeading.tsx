import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type SectionHeadingProps = {
  /** Short uppercase label above the title. */
  eyebrow?: string
  title: ReactNode
  intro?: ReactNode
  align?: 'left' | 'center'
  /** dark: carbon / graphite sections · light: paper sections */
  tone?: 'dark' | 'light'
  /** Heading level. Use 'h1' only once per page. */
  as?: 'h1' | 'h2'
  id?: string
  /** Bottom margin. Pass a value here rather than in className: cn() does not resolve Tailwind conflicts. */
  spacing?: string
  className?: string
}

/**
 * Large section title with an electric tick + uppercase label.
 * Titles are white on dark and carbon on paper. Never blue.
 */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = 'left',
  tone = 'dark',
  as: Tag = 'h2',
  id,
  spacing = 'mb-14 sm:mb-20',
  className,
}: SectionHeadingProps) {
  const dark = tone === 'dark'
  return (
    <div className={cn('max-w-4xl', spacing, align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p className={cn('label mb-6 inline-flex items-center gap-3', dark ? 'text-mist' : 'text-ink-muted')}>
          <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-electric shadow-glow-soft" />
          {eyebrow}
        </p>
      )}
      <Tag id={id} className={cn('text-title', dark ? 'text-white' : 'text-ink')}>
        {title}
      </Tag>
      {intro && <div className={cn('mt-6 max-w-2xl text-body', dark ? 'text-mist' : 'text-ink-muted')}>{intro}</div>}
    </div>
  )
}
