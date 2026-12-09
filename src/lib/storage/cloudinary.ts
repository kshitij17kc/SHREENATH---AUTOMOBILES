import crypto from 'node:crypto'
import path from 'node:path'

import type { Adapter, GeneratedAdapter } from '@payloadcms/plugin-cloud-storage/types'

type CloudinaryOptions = {
  cloudName: string
  apiKey: string
  apiSecret: string
  folder: string
}

/**
 * Minimal Cloudinary adapter for @payloadcms/plugin-cloud-storage.
 * Uses Cloudinary's signed REST API directly so no extra SDK is needed.
 */
export function cloudinaryAdapter(opts: CloudinaryOptions): Adapter {
  const base = `https://api.cloudinary.com/v1_1/${opts.cloudName}/image`

  const sign = (params: Record<string, string>) => {
    const toSign = Object.keys(params)
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join('&')
    return crypto
      .createHash('sha1')
      .update(toSign + opts.apiSecret)
      .digest('hex')
  }

  const publicIdFor = (filename: string) => {
    const name = path.posix.basename(filename, path.posix.extname(filename))
    return `${opts.folder}/${name}`
  }

  const urlFor = (filename: string) =>
    `https://res.cloudinary.com/${opts.cloudName}/image/upload/${opts.folder}/${encodeURIComponent(filename)}`

  return (): GeneratedAdapter => ({
    name: 'cloudinary',

    generateURL: ({ filename }) => urlFor(filename),

    handleUpload: async ({ file }) => {
      const timestamp = Math.floor(Date.now() / 1000).toString()
      const params = { overwrite: 'true', public_id: publicIdFor(file.filename), timestamp }
      const form = new FormData()
      form.append('file', new Blob([new Uint8Array(file.buffer)], { type: file.mimeType }))
      for (const [k, v] of Object.entries(params)) form.append(k, v)
      form.append('api_key', opts.apiKey)
      form.append('signature', sign(params))

      const res = await fetch(`${base}/upload`, { method: 'POST', body: form })
      if (!res.ok) {
        throw new Error(`Cloudinary upload failed (${res.status}): ${await res.text()}`)
      }
    },

    handleDelete: async ({ filename }) => {
      const timestamp = Math.floor(Date.now() / 1000).toString()
      const params = { public_id: publicIdFor(filename), timestamp }
      const form = new FormData()
      for (const [k, v] of Object.entries(params)) form.append(k, v)
      form.append('api_key', opts.apiKey)
      form.append('signature', sign(params))
      const res = await fetch(`${base}/destroy`, { method: 'POST', body: form })
      if (!res.ok) {
        console.error(`[cloudinary] delete failed for ${filename}: ${res.status}`)
      }
    },

    staticHandler: async (_req, { params }) => {
      const res = await fetch(urlFor(params.filename))
      if (!res.ok || !res.body) return new Response('Not found', { status: 404 })
      return new Response(res.body, {
        headers: {
          'Content-Type': res.headers.get('content-type') ?? 'application/octet-stream',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      })
    },
  })
}
