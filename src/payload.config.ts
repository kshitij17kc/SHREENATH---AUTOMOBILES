import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Bookings } from './collections/Bookings'
import { Brands } from './collections/Brands'
import { Enquiries } from './collections/Enquiries'
import { Gallery } from './collections/Gallery'
import { MAX_UPLOAD_BYTES, Media } from './collections/Media'
import { Services } from './collections/Services'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { storagePlugins } from './lib/storage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const secret = process.env.PAYLOAD_SECRET
if (!secret) {
  throw new Error('PAYLOAD_SECRET is not set. Copy .env.example to .env and fill it in.')
}

if (!process.env.DATABASE_URI) {
  console.warn(
    '[payload] DATABASE_URI is not set. Database features are unavailable until it is added to .env.',
  )
}

/**
 * The Postgres adapter creates an internal `initializing` promise that is only
 * awaited inside transactions. When the connection fails it is rejected with no
 * reason and nobody handles it, which surfaces as `unhandledRejection: undefined`.
 * The real connection error is still thrown by `connect()` and logged by Payload;
 * this only attaches a no-op handler to the orphaned promise.
 */
function withHandledInitRejection<T extends { init: (...args: never[]) => unknown }>(result: T): T {
  const init = result.init
  return {
    ...result,
    init: ((...args: Parameters<T['init']>) => {
      const adapter = (
        init as (...a: Parameters<T['init']>) => { initializing?: Promise<unknown> }
      )(...args)
      adapter.initializing?.catch(() => {})
      return adapter
    }) as T['init'],
  }
}

const serverURL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'http://localhost:3000'

export default buildConfig({
  serverURL,
  secret,
  admin: {
    user: Users.slug,
    theme: 'dark',
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' · Shreenath Automobiles Admin',
      description: 'Shreenath Automobiles website administration',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/brand/logo-mark.svg' }],
      robots: 'noindex, nofollow',
    },
    components: {
      beforeDashboard: ['/components/admin/Dashboard#Dashboard'],
      graphics: {
        Logo: '/components/admin/Logo#Logo',
        Icon: '/components/admin/Icon#Icon',
      },
    },
  },
  collections: [Bookings, Enquiries, Services, Gallery, Testimonials, Brands, Media, Users],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: withHandledInitRejection(
    postgresAdapter({
      pool: {
        connectionString: process.env.DATABASE_URI || '',
        // Fail fast instead of hanging a request when the database is unreachable.
        connectionTimeoutMillis: 10_000,
      },
      migrationDir: path.resolve(dirname, 'migrations'),
    }),
  ),
  cookiePrefix: 'sa',
  csrf: [serverURL],
  upload: {
    limits: { fileSize: MAX_UPLOAD_BYTES },
  },
  graphQL: {
    disablePlaygroundInProduction: true,
  },
  sharp,
  plugins: [...storagePlugins()],
})
