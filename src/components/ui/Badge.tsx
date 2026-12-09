import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

type BadgeTone = 'dark' | 'electric' | 'light' | 'success' | 'warning'

const tones: Record<BadgeTone, string> = {
  dark: 'bg-white/5 text-mist ring-steel',
  electric: 'bg-electric/10 text-white ring-electric/60', // white text with an electric ring (never blue text)
  light: 'bg-white text-ink-muted ring-paper-line',
  success: 'bg-[#effaf3] text-[#0e4a26] ring-[#8fd3a8]',
  warning: 'bg-[#fff8e8] text-[#5c4300] ring-[#f0c36d]',
}

export function Badge({ tone = 'dark', className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn('label inline-flex items-center gap-2 rounded-(--radius-btn) px-3 py-1.5 ring-1 ring-inset', tones[tone], className)}
      {...rest}
    />
  )
}

/** Monospace job-card reference code, e.g. "SA-03". */
export function RefCode({ code, tone = 'dark', className }: { code: string; tone?: 'dark' | 'light'; className?: string }) {
  return (
    <span
      className={cn(
        'tabular inline-flex items-center rounded-md px-2 py-0.5 font-mono text-small tracking-wider ring-1 ring-inset',
        tone === 'dark' ? 'bg-carbon/60 text-mist ring-steel' : 'bg-paper text-ink-muted ring-paper-line',
        className,
      )}
    >
      {code}
    </span>
  )
}
