import { describe, expect, it } from 'vitest'

import { contrastRatio, paletteChecks } from '@/lib/contrast'
import { readColorTokens } from '@/lib/design-tokens'

/**
 * Carbon Motorsport: every text / UI pair must meet WCAG AA.
 * Token values are read from globals.css, so a colour change that breaks
 * contrast fails here and names the pair.
 */
describe('Carbon Motorsport contrast (WCAG AA)', () => {
  const tokens = readColorTokens()

  it('finds all required tokens in globals.css', () => {
    for (const name of ['carbon', 'graphite', 'graphite-hover', 'steel', 'mist', 'muted', 'electric', 'electric-hover', 'paper', 'ink', 'ink-muted']) {
      expect(tokens[name], `--color-${name}`).toMatch(/^#[0-9a-f]{6}$/)
    }
  })

  it.each(paletteChecks(tokens).map((p) => [p.label, p] as const))('%s', (_label, pair) => {
    expect(contrastRatio(pair.fg, pair.bg)).toBeGreaterThanOrEqual(pair.minimum)
  })

  it('documents why white is not used on the resting electric button', () => {
    expect(contrastRatio('#ffffff', tokens.electric)).toBeLessThan(4.5)
  })

  it('documents why the requested #6E7888 secondary was lightened', () => {
    expect(contrastRatio('#6e7888', tokens['graphite-hover'])).toBeLessThan(4.5)
  })
})
