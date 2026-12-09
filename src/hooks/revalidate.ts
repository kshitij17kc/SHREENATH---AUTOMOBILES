import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

/**
 * Purges the ISR cache for the public site after content changes in /admin.
 *
 * Content such as services, brands and site settings appears in the navbar,
 * footer and on several pages, so the whole frontend layout is revalidated.
 * Outside of a Next.js request (e.g. the seed script) `revalidatePath` is not
 * available, so failures are ignored. Pass `context.disableRevalidate` to skip.
 */
async function revalidateSite(context: Record<string, unknown> | undefined, reason: string) {
  if (context?.disableRevalidate) return
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch {
    // Not running inside Next.js (CLI / seed). Nothing to revalidate.
    if (process.env.NODE_ENV === 'development') {
      console.info(`[revalidate] skipped (${reason}): not inside a Next.js request`)
    }
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, req, collection }) => {
  await revalidateSite(req.context, `${collection.slug} changed`)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc, req, collection }) => {
  await revalidateSite(req.context, `${collection.slug} deleted`)
  return doc
}

export const revalidateGlobalAfterChange: GlobalAfterChangeHook = async ({ doc, req, global }) => {
  await revalidateSite(req.context, `${global.slug} changed`)
  return doc
}

export const revalidateHooks = {
  afterChange: [revalidateAfterChange],
  afterDelete: [revalidateAfterDelete],
}
