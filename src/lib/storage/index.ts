import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import type { Plugin } from 'payload'

import { cloudinaryAdapter } from './cloudinary'

/**
 * Media storage is selected with MEDIA_STORAGE:
 *   - "local" (default): files are written to /media on disk (development only;
 *     Vercel's filesystem is read-only and ephemeral)
 *   - "vercel-blob": requires BLOB_READ_WRITE_TOKEN
 *   - "cloudinary": requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
 */
export function storagePlugins(): Plugin[] {
  const mode = (process.env.MEDIA_STORAGE ?? 'local').toLowerCase()

  if (mode === 'vercel-blob') {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.warn('[storage] MEDIA_STORAGE=vercel-blob but BLOB_READ_WRITE_TOKEN is missing. Falling back to local disk.')
    }
    return [
      vercelBlobStorage({
        enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
        alwaysInsertFields: true,
        collections: { media: true },
        token: process.env.BLOB_READ_WRITE_TOKEN,
      }),
    ]
  }

  if (mode === 'cloudinary') {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env
    const ready = Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET)
    if (!ready) {
      console.warn('[storage] MEDIA_STORAGE=cloudinary but Cloudinary credentials are missing. Falling back to local disk.')
    }
    return [
      cloudStoragePlugin({
        enabled: ready,
        alwaysInsertFields: true,
        collections: {
          media: {
            adapter: ready
              ? cloudinaryAdapter({
                  cloudName: CLOUDINARY_CLOUD_NAME!,
                  apiKey: CLOUDINARY_API_KEY!,
                  apiSecret: CLOUDINARY_API_SECRET!,
                  folder: process.env.CLOUDINARY_FOLDER || 'shreenath-automobiles',
                })
              : null,
            disableLocalStorage: true,
          },
        },
      }),
    ]
  }

  return []
}
