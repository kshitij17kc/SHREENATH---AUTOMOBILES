import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

type CardProps = HTMLAttributes<HTMLElement> & {
  /** Hover: graphite lightens, subtle electric top-edge glow, slight lift. */
  interactive?: boolean
  /** dark: graphite card on carbon · light: white card on paper */
  tone?: 'dark' | 'light'
  as?: 'div' | 'article' | 'li'
}

const interactiveBase = cn(
  'transition-[transform,background-color,border-color] duration-300 ease-(--ease-studio)',
  'hover:-translate-y-1 focus-within:-translate-y-1 motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0',
  // Thin electric line along the top edge
  'before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px',
  'before:bg-[linear-gradient(90deg,transparent,var(--color-electric),transparent)]',
  'before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100 focus-within:before:opacity-100',
  // Soft light spilling down from that edge
  'after:pointer-events-none after:absolute after:inset-x-8 after:top-0 after:-z-10 after:h-20',
  'after:bg-[radial-gradient(ellipse_at_top,rgb(45_125_255/0.2),transparent_70%)]',
  'after:opacity-0 after:transition-opacity after:duration-300 hover:after:opacity-100 focus-within:after:opacity-100',
)

/** Graphite surface with a 1px steel border. */
export function Card({ interactive, tone = 'dark', as: Tag = 'div', className, ...rest }: CardProps) {
  return (
    <Tag
      className={cn(
        'relative isolate overflow-hidden rounded-(--radius-card) border p-6 sm:p-8',
        tone === 'dark' ? 'border-steel bg-graphite text-mist' : 'border-paper-line bg-white text-ink',
        interactive && interactiveBase,
        interactive && tone === 'dark' && 'hover:bg-graphite-hover focus-within:bg-graphite-hover',
        className,
      )}
      {...rest}
    />
  )
}
