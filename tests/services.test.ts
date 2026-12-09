import { describe, expect, it } from 'vitest'

import { previewText } from '@/components/home/Services'
import { fallbackServices } from '@/lib/fallback-content'
import { seedServices } from '@/seed/data'

describe('service selector content', () => {
  it('seeds 1–3 short included items for every service (admin limits: 3 rows, 60 chars)', () => {
    for (const s of seedServices) {
      expect(s.includedItems.length, s.slug).toBeGreaterThan(0)
      expect(s.includedItems.length, s.slug).toBeLessThanOrEqual(3)
      for (const item of s.includedItems) expect(item.length, item).toBeLessThanOrEqual(45)
    }
  })

  it('cuts the preview at a sentence boundary', () => {
    for (const s of fallbackServices) {
      const text = previewText(s)
      expect(text.length, s.slug).toBeLessThanOrEqual(230)
      expect(text, s.slug).toMatch(/[.!?]$/)
    }
  })
})
