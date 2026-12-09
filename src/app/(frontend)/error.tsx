'use client'

import { RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { useEffect } from 'react'

import { Button, buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { seedSettings } from '@/seed/data'
import { formatPhone, telHref } from '@/lib/site'

/** Error state for public pages: retry, go home, or call the workshop. */
export default function FrontendError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className="relative isolate overflow-hidden bg-carbon" role="alert">
      <div aria-hidden="true" className="texture-grid absolute inset-0 -z-10" />
      <Container className="py-24 sm:py-32">
        <p className="label inline-flex items-center gap-3 text-mist">
          <span
            aria-hidden="true"
            className="h-0.5 w-6 rounded-full bg-electric shadow-glow-soft"
          />
          Something went wrong
        </p>
        <h1 className="mt-6 max-w-3xl text-title">This page could not load.</h1>
        <p className="mt-6 max-w-xl text-body text-mist">
          It is usually a short network problem. Please try again. If you wanted to book, you can
          call us directly.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button size="lg" onClick={reset}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
          <Link href="/" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
            Back to home
          </Link>
          <a
            href={telHref(seedSettings.phonePrimary)}
            className="tabular inline-flex min-h-11 items-center text-small font-semibold text-white underline decoration-steel underline-offset-[6px] hover:decoration-white"
          >
            Call {formatPhone(seedSettings.phonePrimary)}
          </a>
        </div>
      </Container>
    </section>
  )
}
