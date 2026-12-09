import type { Media } from '@/payload-types'

export type ImageData = { src: string; alt: string; width: number; height: number }

/**
 * Normalises a Payload upload field (id or populated doc) into next/image props.
 * Returns null when nothing usable is uploaded.
 */
export function imageFrom(
  media: number | Media | null | undefined,
  opts: { size?: 'thumbnail' | 'card' | 'large'; alt?: string } = {},
): ImageData | null {
  if (!media || typeof media === 'number') return null
  const sized = opts.size ? media.sizes?.[opts.size] : undefined
  const src = sized?.url || media.url
  if (!src) return null
  return {
    src,
    alt: opts.alt || media.alt || '',
    width: sized?.width || media.width || 1600,
    height: sized?.height || media.height || 1200,
  }
}
