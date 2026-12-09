import { logoTile } from '@/lib/og'

export const dynamic = 'force-static'

/** 512×512 raster logo for structured data (Google prefers raster logos) and the web manifest. */
export async function GET() {
  return logoTile(512)
}
