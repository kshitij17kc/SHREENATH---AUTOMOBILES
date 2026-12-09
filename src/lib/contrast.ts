/**
 * WCAG 2.x contrast helpers, plus the palette derived from the brand token
 * exactly the way globals.css derives it with `color-mix(in srgb, …)`.
 */

type RGB = [number, number, number]

export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as RGB
}

export function rgbToHex([r, g, b]: RGB): string {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
}

/** CSS `color-mix(in srgb, a <weight>, b)`. */
export function mix(a: string, b: string, weightOfA: number): string {
  const [x, y] = [hexToRgb(a), hexToRgb(b)]
  return rgbToHex(x.map((v, i) => v * weightOfA + y[i] * (1 - weightOfA)) as RGB)
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(fg: string, bg: string): number {
  const [a, b] = [luminance(fg), luminance(bg)]
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

export type Level = 'AA' | 'AA large/UI' | 'FAIL'
export function wcagLevel(ratio: number): Level {
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA large/UI'
  return 'FAIL'
}

export type PairSpec = { label: string; fg: string; bg: string; minimum: 4.5 | 3 }

/**
 * Every text / UI pair the Carbon Motorsport system uses, with the WCAG
 * minimum it must meet (4.5 text, 3 for icons / focus rings / input borders).
 * `t` is the token map from globals.css.
 */
export function paletteChecks(t: Record<string, string>): PairSpec[] {
  return [
    { label: 'Heading: white on carbon', fg: '#ffffff', bg: t.carbon, minimum: 4.5 },
    { label: 'Heading: white on graphite', fg: '#ffffff', bg: t.graphite, minimum: 4.5 },
    { label: 'Body: mist on carbon', fg: t.mist, bg: t.carbon, minimum: 4.5 },
    { label: 'Body: mist on graphite', fg: t.mist, bg: t.graphite, minimum: 4.5 },
    { label: 'Body: mist on graphite hover', fg: t.mist, bg: t['graphite-hover'], minimum: 4.5 },
    { label: 'Secondary on carbon', fg: t.muted, bg: t.carbon, minimum: 4.5 },
    { label: 'Secondary on graphite', fg: t.muted, bg: t.graphite, minimum: 4.5 },
    { label: 'Secondary on graphite hover', fg: t.muted, bg: t['graphite-hover'], minimum: 4.5 },
    { label: 'Button: carbon on electric', fg: t.carbon, bg: t.electric, minimum: 4.5 },
    { label: 'Button hover: white on electric hover', fg: '#ffffff', bg: t['electric-hover'], minimum: 4.5 },
    { label: 'Icon / focus: electric on carbon', fg: t.electric, bg: t.carbon, minimum: 3 },
    { label: 'Icon / focus: electric on graphite', fg: t.electric, bg: t.graphite, minimum: 3 },
    { label: 'Focus ring: electric on paper', fg: t.electric, bg: t.paper, minimum: 3 },
    { label: 'Light section: ink on paper', fg: t.ink, bg: t.paper, minimum: 4.5 },
    { label: 'Light section: secondary on paper', fg: t['ink-muted'], bg: t.paper, minimum: 4.5 },
    { label: 'Light section: secondary on white field', fg: t['ink-muted'], bg: '#ffffff', minimum: 4.5 },
    { label: 'Input border on white', fg: t['paper-border'], bg: '#ffffff', minimum: 3 },
    { label: 'Error text on white', fg: t.danger, bg: '#ffffff', minimum: 4.5 },
    { label: 'WhatsApp: white on green', fg: '#ffffff', bg: t.whatsapp, minimum: 4.5 },
  ]
}
