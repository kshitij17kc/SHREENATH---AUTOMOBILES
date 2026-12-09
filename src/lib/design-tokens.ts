import fs from 'node:fs'
import path from 'node:path'

/**
 * Reads colour tokens straight from globals.css so tooling (contrast test,
 * preview page) always reflects the real values. Server/Node only.
 */
export function readColorTokens(): Record<string, string> {
  const css = fs.readFileSync(path.join(process.cwd(), 'src/app/(frontend)/globals.css'), 'utf8')
  const tokens: Record<string, string> = {}
  for (const m of css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    tokens[m[1]] = m[2].toLowerCase()
  }
  return tokens
}

export function readColorToken(name: string): string {
  const value = readColorTokens()[name]
  if (!value) throw new Error(`--color-${name} (6-digit hex) not found in globals.css`)
  return value
}
