type Bucket = { count: number; resetAt: number }

export type RateLimit = { limit: number; windowMs: number }

export type RateLimitResult = { ok: true } | { ok: false; retryAfterSeconds: number }

// Best-effort, per-instance counters: serverless instances do not share memory,
// so this bounds bursts and casual abuse but is not a durable global quota.
const buckets = new Map<string, Bucket>()
const MAX_BUCKETS = 10_000

function prune(now: number) {
  if (buckets.size < MAX_BUCKETS) return
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
  if (buckets.size >= MAX_BUCKETS) buckets.clear()
}

export function checkRateLimit(key: string, rules: RateLimit[]): RateLimitResult {
  const now = Date.now()
  prune(now)

  let blockedFor = 0
  const touched: Bucket[] = []

  for (const { limit, windowMs } of rules) {
    const id = `${key}:${windowMs}`
    let bucket = buckets.get(id)
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs }
      buckets.set(id, bucket)
    }
    if (bucket.count >= limit) {
      blockedFor = Math.max(blockedFor, bucket.resetAt - now)
    }
    touched.push(bucket)
  }

  if (blockedFor > 0) {
    return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil(blockedFor / 1000)) }
  }
  for (const bucket of touched) bucket.count += 1
  return { ok: true }
}

export function clientIp(req: Request) {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return req.headers.get('x-real-ip')?.trim() || forwarded || 'unknown'
}
