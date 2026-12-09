'use client'

import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { useState } from 'react'

type Item = { id: number; name: string; text: string; sourceLink: string | null }

/** One review at a time, manual navigation only (no autoplay). */
export function TestimonialCarousel({ items }: { items: Item[] }) {
  const [i, setI] = useState(0)
  const count = items.length
  const item = items[i]

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Customer reviews" className="relative">
      <figure
        key={item.id}
        role="group"
        aria-roledescription="slide"
        aria-label={`${i + 1} of ${count}`}
        className="animate-rise max-w-4xl"
      >
        <span aria-hidden="true" className="font-display block text-[6rem] leading-[0.6] font-extrabold text-electric/70">
          &ldquo;
        </span>
        <blockquote className="mt-4">
          <p className="text-body font-medium whitespace-pre-line text-white">{item.text}</p>
        </blockquote>
        <figcaption className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-small">
          <span className="font-semibold text-white">{item.name}</span>
          {item.sourceLink && (
            <a
              href={item.sourceLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-mist underline-offset-4 hover:text-white hover:underline"
            >
              View original review
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </figcaption>
      </figure>

      {count > 1 && (
        <div className="mt-10 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setI((i - 1 + count) % count)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-steel text-white hover:border-white"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
            <span className="sr-only">Previous review</span>
          </button>
          <button
            type="button"
            onClick={() => setI((i + 1) % count)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-steel text-white hover:border-white"
          >
            <ArrowRight className="size-5" aria-hidden="true" />
            <span className="sr-only">Next review</span>
          </button>
          <p className="tabular ml-2 text-small text-muted" aria-live="polite">
            {i + 1} / {count}
          </p>
        </div>
      )}
    </div>
  )
}
