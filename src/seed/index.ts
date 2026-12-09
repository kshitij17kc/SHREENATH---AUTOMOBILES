/**
 * Seed script: `npm run seed` (add `-- --force` to overwrite seeded content).
 *
 * - Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD (never overwrites an existing password)
 * - Creates the 12 services and the brands (skips existing ones unless --force)
 * - Fills business details in Site Settings (only fields that are empty, unless --force)
 *
 * Owner-only fields (hours, map embed, review link, coordinates, socials, domain…) are never touched.
 * The Google Business Profile and Directions links supplied by the owner are seeded if empty.
 */
import 'dotenv/config'

import { getPayload } from 'payload'

import { passwordProblem } from '../lib/password'
import config from '../payload.config'
import { seedBrands, seedServices, seedSettings } from './data'

const force = process.argv.includes('--force')
const ctx = { disableRevalidate: true }

async function run() {
  const payload = await getPayload({ config })
  const log = (msg: string) => payload.logger.info(`[seed] ${msg}`)

  // ── Admin user ────────────────────────────────────────────────
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) {
    payload.logger.warn(
      '[seed] ADMIN_EMAIL / ADMIN_PASSWORD are empty in .env: skipping the admin user. Set them and run the seed again.',
    )
  } else if (passwordProblem(password, email)) {
    throw new Error(
      `ADMIN_PASSWORD in .env is not strong enough: ${passwordProblem(password, email)}`,
    )
  } else {
    await seedAdmin(email, password)
  }

  async function seedAdmin(email: string, password: string) {
    const existingUser = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
    })
    if (existingUser.docs.length === 0) {
      await payload.create({
        collection: 'users',
        data: { email, password, name: 'Workshop Admin' },
        context: ctx,
      })
      log(`created admin ${email}`)
    } else {
      log(`admin ${email} already exists (password not changed)`)
    }
  }

  // ── Services ──────────────────────────────────────────────────
  for (const [i, s] of seedServices.entries()) {
    const data = {
      ...s,
      includedItems: s.includedItems.map((text) => ({ text })),
      highlights: s.highlights.map((text) => ({ text })),
      order: (i + 1) * 10,
      visible: true,
    }
    const existing = await payload.find({
      collection: 'services',
      where: { slug: { equals: s.slug } },
      limit: 1,
    })
    if (existing.docs.length === 0) {
      await payload.create({ collection: 'services', data, context: ctx })
      log(`service created: ${s.refCode} ${s.title}`)
    } else if (force) {
      await payload.update({ collection: 'services', id: existing.docs[0].id, data, context: ctx })
      log(`service updated: ${s.refCode} ${s.title}`)
    } else if (!existing.docs[0].includedItems?.length) {
      // New field: fill it on existing services without touching anything the owner edited.
      await payload.update({
        collection: 'services',
        id: existing.docs[0].id,
        data: { includedItems: data.includedItems },
        context: ctx,
      })
      log(`service included items added: ${s.refCode} ${s.title}`)
    }
  }

  // ── Brands ────────────────────────────────────────────────────
  for (const [i, b] of seedBrands.entries()) {
    const existing = await payload.find({
      collection: 'brands',
      where: { name: { equals: b.name } },
      limit: 1,
    })
    const data = { name: b.name, featured: Boolean(b.featured), order: (i + 1) * 10, visible: true }
    if (existing.docs.length === 0) {
      await payload.create({ collection: 'brands', data, context: ctx })
      log(`brand created: ${b.name}`)
    } else if (force) {
      await payload.update({ collection: 'brands', id: existing.docs[0].id, data, context: ctx })
    }
  }

  // ── Site settings ─────────────────────────────────────────────
  const current = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const pick = <T>(currentValue: T | null | undefined, seedValue: T): T =>
    force || currentValue === null || currentValue === undefined || currentValue === ''
      ? seedValue
      : currentValue

  await payload.updateGlobal({
    slug: 'site-settings',
    context: ctx,
    data: {
      businessName: pick(current.businessName, seedSettings.businessName),
      shortDescription: pick(current.shortDescription, seedSettings.shortDescription),
      tagline: pick(current.tagline, seedSettings.tagline),
      taglineHindi: pick(current.taglineHindi, seedSettings.taglineHindi),
      phonePrimary: pick(current.phonePrimary, seedSettings.phonePrimary),
      phoneSecondary: pick(current.phoneSecondary, seedSettings.phoneSecondary),
      whatsappNumber: pick(current.whatsappNumber, seedSettings.whatsappNumber),
      email: pick(current.email, seedSettings.email),
      defaultMetaDescription: pick(
        current.defaultMetaDescription,
        seedSettings.defaultMetaDescription,
      ),
      googleBusinessProfileUrl: pick(
        current.googleBusinessProfileUrl,
        seedSettings.googleBusinessProfileUrl,
      ),
      directionsUrl: pick(current.directionsUrl, seedSettings.directionsUrl),
      address: {
        ...current.address,
        streetAddress: pick(current.address?.streetAddress, seedSettings.address.streetAddress),
        locality: pick(current.address?.locality, seedSettings.address.locality),
        city: pick(current.address?.city, seedSettings.address.city),
        state: pick(current.address?.state, seedSettings.address.state),
        country: pick(current.address?.country, seedSettings.address.country),
      },
    },
  })
  log('site settings updated')

  log('done ✔')
}

// Top-level await: `payload run` calls process.exit() as soon as this module finishes
// loading, so an un-awaited run() would be killed before it writes anything.
try {
  await run()
  process.exit(0)
} catch (err) {
  console.error('[seed] failed:', err)
  process.exit(1)
}
