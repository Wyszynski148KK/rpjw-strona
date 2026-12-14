export type RateLimitOptions = {
  limit: number
  windowMs: number
  maxKeys?: number
}

export type RateLimitResult = {
  allowed: boolean
  remaining: number
  retryAfterMs: number
}

export type RateLimiter = {
  consume: (key: string, now?: number) => RateLimitResult
  reset: () => void
}

export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = 10_000,
}: RateLimitOptions): RateLimiter {
  const hits = new Map<string, number[]>()

  function recentHits(key: string, now: number): number[] {
    const windowStart = now - windowMs
    return (hits.get(key) ?? []).filter((time) => time > windowStart)
  }

  function evictOldest() {
    const oldestKey = hits.keys().next().value
    if (oldestKey !== undefined) hits.delete(oldestKey)
  }

  return {
    consume(key, now = Date.now()) {
      const recent = recentHits(key, now)
      if (recent.length >= limit) {
        hits.set(key, recent)
        return { allowed: false, remaining: 0, retryAfterMs: recent[0]! + windowMs - now }
      }
      recent.push(now)
      hits.delete(key)
      if (hits.size >= maxKeys) evictOldest()
      hits.set(key, recent)
      return { allowed: true, remaining: limit - recent.length, retryAfterMs: 0 }
    },
    reset() {
      hits.clear()
    },
  }
}

const hourMs = 60 * 60 * 1000

function contactLimitFromEnv(): number {
  const value = Number(process.env.CONTACT_RATE_LIMIT_PER_HOUR)
  return Number.isInteger(value) && value > 0 ? value : 5
}

export const contactRateLimiter = createRateLimiter({
  limit: contactLimitFromEnv(),
  windowMs: hourMs,
})
