'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useRef } from 'react'

import { BeforeAfterSlider } from './BeforeAfterSlider'
import type { GalleryItem } from './GalleryGrid'

type Props = {
  items: GalleryItem[]
  index: number
  onIndexChange: (i: number) => void
  onClose: () => void
}

/** Modal photo viewer: Esc closes, ←/→ navigate, focus is trapped inside. */
export function Lightbox({ items, index, onIndexChange, onClose }: Props) {
  const dialog = useRef<HTMLDivElement>(null)
  const item = items[index]
  const count = items.length

  useEffect(() => {
    const el = dialog.current
    el?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowRight' && count > 1 && !(e.target as HTMLElement).matches('[role=slider]')) {
        onIndexChange((index + 1) % count)
      } else if (e.key === 'ArrowLeft' && count > 1 && !(e.target as HTMLElement).matches('[role=slider]')) {
        onIndexChange((index - 1 + count) % count)
      } else if (e.key === 'Tab') {
        const focusable = Array.from(dialog.current?.querySelectorAll<HTMLElement>('button, [tabindex="0"]') ?? [])
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [index, count, onClose, onIndexChange])

  const caption = item.caption || item.image.alt.replace(/^After: /, '')

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${count}`}
      className="fixed inset-0 z-[70] flex flex-col bg-carbon/95 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <p className="tabular text-small text-mist" aria-live="polite">
          {index + 1} / {count} · {item.categoryLabel}
        </p>
        <button
          type="button"
          data-autofocus
          onClick={onClose}
          className="inline-flex size-11 items-center justify-center rounded-(--radius-btn) border border-steel text-white hover:border-white"
        >
          <X className="size-5" aria-hidden="true" />
          <span className="sr-only">Close (Esc)</span>
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <figure className="flex max-h-full w-full max-w-5xl flex-col">
          {item.before ? (
            <BeforeAfterSlider before={item.before} after={item.image} label={caption} sizes="(min-width: 1024px) 64rem, 100vw" />
          ) : (
            <div className="relative aspect-[4/3] max-h-[75svh] w-full">
              <Image src={item.image.src} alt={item.image.alt} fill sizes="(min-width: 1024px) 64rem, 100vw" className="object-contain" />
            </div>
          )}
          {caption && <figcaption className="mt-3 text-center text-small text-mist">{caption}</figcaption>}
        </figure>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => onIndexChange((index - 1 + count) % count)}
              className="absolute left-2 inline-flex size-11 items-center justify-center rounded-full border border-steel bg-carbon text-white hover:border-white sm:left-6 max-sm:bottom-6"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
              <span className="sr-only">Previous photo</span>
            </button>
            <button
              type="button"
              onClick={() => onIndexChange((index + 1) % count)}
              className="absolute right-2 inline-flex size-11 items-center justify-center rounded-full border border-steel bg-carbon text-white hover:border-white sm:right-6 max-sm:bottom-6"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
              <span className="sr-only">Next photo</span>
            </button>
          </>
        )}
      </div>
    </div>
  )
}
