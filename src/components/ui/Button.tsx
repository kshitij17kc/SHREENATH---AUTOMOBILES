import Link from 'next/link'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'whatsapp'
/** Background the button sits on: dark (carbon / graphite, default) or light (paper sections). */
export type ButtonTone = 'dark' | 'light'
export type ButtonSize = 'md' | 'lg'

type StyleProps = {
  variant?: ButtonVariant
  tone?: ButtonTone
  size?: ButtonSize
  fullWidth?: boolean
  className?: string
}

export function buttonClasses({ variant = 'primary', tone = 'dark', size = 'md', fullWidth, className }: StyleProps) {
  return cn(
    'group/btn relative inline-flex select-none items-center justify-center gap-2 rounded-(--radius-btn) font-semibold whitespace-nowrap',
    'transition-[background-color,color,box-shadow,border-color,transform] duration-200 ease-(--ease-studio)',
    'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
    'active:translate-y-px',
    size === 'md' && 'min-h-11 px-5 text-small tracking-wide',
    size === 'lg' && 'min-h-13 px-7 text-body',
    fullWidth && 'w-full',
    // Rest: carbon on electric 5.12 · Hover: white on electric-hover 5.20, plus soft outer glow
    variant === 'primary' && 'bg-electric text-carbon hover:bg-electric-hover hover:text-white hover:shadow-glow',
    variant === 'whatsapp' && 'bg-whatsapp text-white hover:bg-whatsapp-hover',
    // 1px white outline
    variant === 'secondary' && tone === 'dark' && 'border border-white/80 text-white hover:border-white hover:bg-white/8',
    variant === 'secondary' && tone === 'light' && 'border border-ink text-ink hover:bg-ink/5',
    variant === 'ghost' && tone === 'dark' && 'text-white hover:bg-white/8',
    variant === 'ghost' && tone === 'light' && 'text-ink hover:bg-ink/5',
    className,
  )
}

type ButtonProps = StyleProps & ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }

export function Button({ variant, tone, size, fullWidth, className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, tone, size, fullWidth, className })} {...rest} />
}

type ButtonLinkProps = StyleProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    href: string
    children: ReactNode
    /** Open in a new tab (adds rel="noopener noreferrer"). Used for WhatsApp / maps. */
    external?: boolean
  }

/**
 * Link styled as a button. Internal paths use next/link; tel:, mailto:,
 * https: links render a plain anchor.
 */
export function ButtonLink({ href, variant, tone, size, fullWidth, className, external, ...rest }: ButtonLinkProps) {
  const classes = buttonClasses({ variant, tone, size, fullWidth, className })
  const isInternal = href.startsWith('/') && !href.startsWith('//')
  if (isInternal && !external) {
    return <Link href={href} className={classes} {...rest} />
  }
  return (
    <a
      href={href}
      className={classes}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    />
  )
}
