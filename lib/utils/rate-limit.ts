const map = new Map<string, { count: number; windowStart: number }>()

/**
 * Simple in-memory rate limiter (per-server-instance).
 * Suitable for single-instance deployments; replace with Redis for multi-instance.
 *
 * @returns true if the request should be blocked
 */
export function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now()
  const entry = map.get(key) ?? { count: 0, windowStart: now }

  if (now - entry.windowStart > windowMs) {
    entry.count = 0
    entry.windowStart = now
  }

  entry.count++
  map.set(key, entry)
  return entry.count > maxRequests
}
