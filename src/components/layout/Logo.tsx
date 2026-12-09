import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/lib/cn'

type LogoProps = {
  name: string
  locality?: string
  className?: string
  /** Render as a link to the homepage (default true). */
  link?: boolean
  size?: 'md' | 'lg'
  /** Preload the mark (navbar only). */
  priority?: boolean
}

export function Logo({ name, locality, className, link = true, size = 'md', priority = false }: LogoProps) {
  const px = size === 'lg' ? 48 : 40
  const content = (
    <>
      <Image
        src="/brand/logo-mark.svg"
        alt="Shreenath Automobiles logo"
        width={px}
        height={px}
        loading={priority ? 'eager' : undefined}
        className="shrink-0 rounded-[10px]"
      />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="font-display font-wide text-body leading-none font-extrabold tracking-tight text-white">{name}</span>
        {locality && <span className="mt-1.5 text-small leading-none text-muted">{locality}</span>}
      </span>
    </>
  )

  if (!link) return <div className={cn('flex items-center gap-3', className)}>{content}</div>

  return (
    <Link href="/" className={cn('flex items-center gap-3 rounded-lg', className)} aria-label={`${name}, home`}>
      {content}
    </Link>
  )
}
