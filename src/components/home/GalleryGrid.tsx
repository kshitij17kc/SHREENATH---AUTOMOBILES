'use client'

import { Expand } from 'lucide-react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useRef, useState } from 'react'

import { cn } from '@/lib/cn'
import type { ImageData } from '@/lib/media'

export type GalleryItem = {
  id: number
  category: string
  categoryLabel: string
  caption: string | null
  image: ImageData
  /** Present for before/after items; `image` is then the "after" photo. */
  before?: ImageData
}

// Loaded only when someone opens a photo.
const Lightbox = dynamic(() => import('./Lightbox').then((m) => m.Lightbox), { ssr: false })

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const categories = Array.from(new Map(items.map((i) => [i.category, i.categoryLabel])).entries())
  const [filter, setFilter] = useState<string>('all')
  const [open, setOpen] = useState<number | null>(null)
  const triggers = useRef<Map<number, HTMLButtonElement>>(new Map())

  const shown = filter === 'all' ? items : items.filter((i) => i.category === filter)
  const openItem = open === null ? null : shown[open]

  return (
    <>
      {categories.length > 1 && (
        <div role="group" aria-label="Filter photos by category" className="mb-10 flex flex-wrap gap-2">
          {[['all', 'All'] as const, ...categories].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={cn(
                'min-h-11 rounded-(--radius-btn) border px-4 text-small font-semibold transition-colors',
                filter === value
                  ? 'border-electric bg-electric/10 text-white shadow-glow-soft'
                  : 'border-steel text-mist hover:border-mist hover:text-white',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {shown.map((item, i) => (
          <li key={item.id} className={cn('reveal', i % 5 === 0 && 'col-span-2 row-span-2')}>
            <button
              type="button"
              ref={(el) => {
                if (el) triggers.current.set(item.id, el)
                else triggers.current.delete(item.id)
              }}
              onClick={() => setOpen(i)}
              className="group relative block aspect-square w-full overflow-hidden rounded-(--radius-card) border border-steel bg-graphite"
            >
              <Image
                src={item.image.src}
                alt={item.image.alt}
                fill
                sizes={i % 5 === 0 ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw'}
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
              />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-[linear-gradient(0deg,rgb(10_12_16/0.9),transparent)] p-3 pt-10 text-left">
                <span className="label text-white">{item.before ? 'Before / After' : item.categoryLabel}</span>
                <Expand className="size-4 shrink-0 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />
              </span>
              <span className="sr-only">Open photo</span>
            </button>
          </li>
        ))}
      </ul>

      {openItem && (
        <Lightbox
          items={shown}
          index={open as number}
          onIndexChange={setOpen}
          onClose={() => {
            const id = openItem.id
            setOpen(null)
            // Return focus to the photo that opened the lightbox.
            requestAnimationFrame(() => triggers.current.get(id)?.focus())
          }}
        />
      )}
    </>
  )
}
