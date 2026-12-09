import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

export const OG_SIZE = { width: 1200, height: 630 }

async function logoDataUri(): Promise<string> {
  const svg = await readFile(path.join(process.cwd(), 'public/brand/logo-mark.svg'), 'utf8')
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

/** Branded 1200×630 social card in the Carbon Motorsport style. */
export async function brandCard({ title, eyebrow, footer }: { title: string; eyebrow: string; footer: string }) {
  const logo = await logoDataUri()
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#0A0C10',
          backgroundImage:
            'radial-gradient(circle at 85% 10%, rgba(45,125,255,0.35), transparent 45%), linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 48px 48px, 48px 48px',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={88} height={88} alt="" style={{ borderRadius: 18 }} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 38, fontWeight: 700 }}>Shreenath Automobiles</div>
            <div style={{ fontSize: 26, color: '#A9B3C1' }}>{eyebrow}</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div style={{ fontSize: title.length > 40 ? 64 : 80, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1, maxWidth: 1000 }}>{title}</div>
          <div style={{ display: 'flex', width: 360, height: 3, background: 'linear-gradient(90deg, #2D7DFF, rgba(45,125,255,0))' }} />
        </div>
        <div style={{ fontSize: 26, color: '#A9B3C1' }}>{footer}</div>
      </div>
    ),
    OG_SIZE,
  )
}

/** Square logo tile (apple-icon, /logo.png). */
export async function logoTile(size: number) {
  const logo = await logoDataUri()
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0A0C10' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={Math.round(size * 0.86)} height={Math.round(size * 0.86)} alt="" />
      </div>
    ),
    { width: size, height: size },
  )
}
