'use client'

import Image from 'next/image'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import type { ImageData } from '@/lib/media'

type Props = {
  before: ImageData
  after: ImageData
  /** Accessible name, e.g. "Front bumper before and after repair". */
  label: string
  sizes?: string
  className?: string
}

/**
 * Accessible before/after comparison. Drag anywhere on the image or the handle,
 * or focus the handle and use ←/→ (5%), PageUp/PageDown (10%), Home/End.
 */
export function BeforeAfterSlider({ before, after, label, sizes = '(min-width: 1024px) 55vw, 100vw', className }: Props) {
  const [pos, setPos] = useState(50)
  const box = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  function fromPointer(clientX: number) {
    const r = box.current?.getBoundingClientRect()
    if (!r || r.width === 0) return
    setPos(Math.round(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100))))
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    fromPointer(e.clientX)
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -10, PageUp: 10 }[e.key]
    if (step !== undefined) setPos((p) => Math.min(100, Math.max(0, p + step)))
    else if (e.key === 'Home') setPos(0)
    else if (e.key === 'End') setPos(100)
    else return
    e.preventDefault()
  }

  return (
    <div
      ref={box}
      className={`relative aspect-[4/3] touch-pan-y overflow-hidden rounded-(--radius-card) border border-steel bg-graphite select-none ${className ?? ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <Image src={after.src} alt={after.alt} fill sizes={sizes} className="pointer-events-none object-cover" draggable={false} />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before.src} alt={before.alt} fill sizes={sizes} className="pointer-events-none object-cover" draggable={false} />
      </div>

      <span className="label pointer-events-none absolute top-4 left-4 rounded-md bg-carbon/80 px-2.5 py-1 text-white">Before</span>
      <span className="label pointer-events-none absolute top-4 right-4 rounded-md bg-carbon/80 px-2.5 py-1 text-white">After</span>

      {/* Divider + handle */}
      <div className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_14px_2px_rgb(45_125_255/0.7)]" style={{ left: `${pos}%` }} />
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${label}: comparison slider`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pos}
        aria-valuetext={`${pos}% before, ${100 - pos}% after`}
        onKeyDown={onKeyDown}
        className="absolute top-1/2 inline-flex size-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-white/80 bg-carbon text-white shadow-glow"
        style={{ left: `${pos}%` }}
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  )
}
