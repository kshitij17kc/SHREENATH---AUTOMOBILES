import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

/**
 * Per-IP limits. Uses Upstash Redis when configured; otherwise an in-memory
 * sliding window (fine for development, but it resets on every serverless
 * cold start, so configure Upstash in production).
 *
 * No `server-only` import here: the admin login limiter is loaded by the
 * Payload config, which also runs in the Payload CLI (migrate, seed).
 */

const BUCKETS = {
  booking: { limit: 5, windowMs: 10 * 60 * 1000, window: '10 m' },
  enquiry: { limit: 5, windowMs: 10 * 60 * 1000, window: '10 m' },
  /** Admin login and password-reset attempts per IP (on top of Payload's per-account lockout). */
  login: { limit: 10, windowMs: 15 * 60 * 1000, window: '15 m' },
} as const satisfies Record<string, { limit: number; windowMs: number; window: `${number} m` }>

export type Bucket = keyof typeof BUCKETS

const hasUpstash = () =>
  Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)

const upstash: Partial<Record<Bucket, Ratelimit>> = {}
function upstashLimiter(bucket: Bucket): Ratelimit {
  upstash[bucket] ??= new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(BUCKETS[bucket].limit, BUCKETS[bucket].window),
    prefix: `sa:rl:${bucket}`,
    analytics: false,
  })
  return upstash[bucket]
}

const memory = new Map<string, number[]>()
let warned = false
function memoryLimit(bucket: Bucket, ip: string): boolean {
  if (!warned) {
    warned = true
    console.warn(
      '[rate-limit] UPSTASH_REDIS_REST_URL / TOKEN not set: using an in-memory limiter (development only).',
    )
  }
  const { limit, windowMs } = BUCKETS[bucket]
  const key = `${bucket}:${ip}`
  const now = Date.now()
  const hits = (memory.get(key) ?? []).filter((t) => now - t < windowMs)
  if (hits.length >= limit) {
    memory.set(key, hits)
    return false
  }
  hits.push(now)
  memory.set(key, hits)
  // Keep the map from growing without bound.
  if (memory.size > 5000) {
    for (const [k, v] of memory) if (v.every((t) => now - t >= windowMs)) memory.delete(k)
  }
  return true
}

/** true = allowed. Fails open if Redis itself is unreachable (logged), so customers are never blocked by an outage. */
export async function checkRateLimit(bucket: Bucket, ip: string): Promise<boolean> {
  if (!hasUpstash()) return memoryLimit(bucket, ip)
  try {
    const { success } = await upstashLimiter(bucket).limit(ip)
    return success
  } catch (error) {
    console.warn('[rate-limit] Upstash unavailable, falling back to in-memory limiter:', error)
    return memoryLimit(bucket, ip)
  }
}

/** Test helper: forget in-memory hits. */
export function resetMemoryRateLimits(): void {
  memory.clear()
}
