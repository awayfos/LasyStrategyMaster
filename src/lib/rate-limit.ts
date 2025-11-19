/**
 * Rate Limiting Utility - Optimized with Map and automatic cleanup
 */

interface RateLimitEntry {
  count: number
  resetAt: number
}

// Use Map for better performance than object
const store = new Map<string, RateLimitEntry>()

export interface RateLimitOptions {
  maxRequests?: number
  windowMs?: number
}

export function rateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): { allowed: boolean; remaining: number; resetAt: number } {
  const maxRequests = options.maxRequests || 100
  const windowMs = options.windowMs || 60000 // 1 minute
  const now = Date.now()
  const key = identifier

  // Get or create entry
  let entry = store.get(key)

  // Reset if expired
  if (!entry || entry.resetAt < now) {
    entry = {
      count: 1,
      resetAt: now + windowMs,
    }
    store.set(key, entry)
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetAt: entry.resetAt,
    }
  }

  // Check limit
  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt,
    }
  }

  // Increment and update
  entry.count++
  store.set(key, entry)
  
  return {
    allowed: true,
    remaining: maxRequests - entry.count,
    resetAt: entry.resetAt,
  }
}

// Optimized cleanup with Map iteration
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of store.entries()) {
      if (entry.resetAt < now) {
        store.delete(key)
      }
    }
  }, 60000) // Cleanup every minute
}


