import { ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { Container } from '@/components/ui/Container'
import type { ImageData } from '@/lib/media'
import { buildBreadcrumbJsonLd, type Crumb } from '@/lib/structured-data'
import type { SiteSetting } from '@/payload-types'

import { JsonLd } from './JsonLd'

type Props = {
  settings: SiteSetting
  /** Trail after Home; the last item is the current page. Also emitted as BreadcrumbList JSON-LD. */
  crumbs: Crumb[]
  eyebrow?: string
  title: ReactNode
  intro?: ReactNode
  /** One main action (and optionally a quiet secondary text link). */
  actions?: ReactNode
  image?: ImageData | null
  imagePriority?: boolean
}

/** One clear hero per inner page: breadcrumb, single H1, intro, one CTA, optional edge-bleeding image. */
export function PageHero({ settings, crumbs, eyebrow, title, intro, actions, image, imagePriority = true }: Props) {
  return (
    <section className="relative isolate overflow-hidden border-b border-steel bg-carbon">
      <div aria-hidden="true" className="texture-grid absolute inset-0 -z-20 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 -z-10 h-[30rem] w-[50rem] rounded-full bg-[radial-gradient(closest-side,rgb(45_125_255/0.14),transparent)]"
      />
      <JsonLd data={buildBreadcrumbJsonLd(settings, crumbs)} />
      <Container className={image ? 'grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:gap-16 lg:py-24' : 'py-16 sm:py-20 lg:py-28'}>
        <div className={image ? 'lg:col-span-6' : 'max-w-4xl'}>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-small text-muted">
              <li>
                <Link href="/" className="inline-flex min-h-11 items-center hover:text-white">
                  Home
                </Link>
              </li>
              {crumbs.map((c, i) => {
                const last = i === crumbs.length - 1
                return (
                  <li key={c.path} className="inline-flex items-center gap-1.5">
                    <ChevronRight className="size-3.5 text-steel" aria-hidden="true" />
                    {last ? (
                      <span aria-current="page" className="text-mist">
                        {c.name}
                      </span>
                    ) : (
                      <Link href={c.path} className="inline-flex min-h-11 items-center hover:text-white">
                        {c.name}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>
          {eyebrow && (
            <p className="label mt-8 inline-flex items-center gap-3 text-mist">
              <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-electric shadow-glow-soft" />
              {eyebrow}
            </p>
          )}
          <h1 className="animate-rise mt-5 text-title">{title}</h1>
          {intro && <div className="mt-6 max-w-2xl text-body text-mist">{intro}</div>}
          {actions && <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">{actions}</div>}
          {actions && <div aria-hidden="true" className="electric-line mt-10 max-w-xs" />}
        </div>
        {image && (
          <div className="relative lg:col-span-6 lg:-mr-[max(2rem,calc((100vw-1320px)/2+2rem))]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-steel lg:aspect-[16/11] lg:rounded-r-none lg:border-r-0">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 55vw, 100vw"
                {...(imagePriority ? { preload: true, fetchPriority: 'high' as const } : {})}
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(120%_80%_at_100%_0%,rgb(45_125_255/0.25),transparent_55%),linear-gradient(90deg,rgb(10_12_16/0.45),transparent_45%)]"
              />
            </div>
          </div>
        )}
      </Container>
    </section>
  )
}
