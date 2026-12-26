/**
 * Простейший in-memory rate limiter для защиты формы входа от перебора.
 * Подходит для однопроцессного деплоя; для нескольких инстансов нужен Redis.
 */

type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()
const MAX_BUCKETS = 5000

export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number }

export function checkRateLimit(key: string, limit = 10, windowMs = 10 * 60 * 1000): RateLimitResult {
  const now = Date.now()

  if (buckets.size > MAX_BUCKETS) {
    buckets.clear()
  }

  const bucket = buckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })

    return { allowed: true, retryAfterSeconds: 0 }
  }

  bucket.count += 1

  if (bucket.count > limit) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) }
  }

  return { allowed: true, retryAfterSeconds: 0 }
}

export function resetRateLimit(key: string): void {
  buckets.delete(key)
}
