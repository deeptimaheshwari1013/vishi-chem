/**
 * Sliding-window rate limiter interface.
 * Uses an in-memory store for local development and tests; can be swapped
 * cleanly to Upstash Redis in production when UPSTASH_REDIS_REST_URL is set.
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAtMs: number;
}

export interface RateLimiter {
  check(key: string, limit: number, windowMs: number): Promise<RateLimitResult>;
}

class InMemorySlidingWindowLimiter implements RateLimiter {
  private readonly buckets = new Map<string, number[]>();

  async check(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
    const now = Date.now();
    const cutoff = now - windowMs;
    const history = (this.buckets.get(key) ?? []).filter((ts) => ts > cutoff);

    if (history.length >= limit) {
      const oldest = history[0] ?? now;
      this.buckets.set(key, history);
      return {
        allowed: false,
        remaining: 0,
        resetAtMs: oldest + windowMs,
      };
    }

    history.push(now);
    this.buckets.set(key, history);

    // Opportunistic cleanup so long-lived dev processes do not leak memory.
    if (this.buckets.size > 5000) {
      for (const [bucketKey, timestamps] of this.buckets.entries()) {
        if ((timestamps[timestamps.length - 1] ?? 0) <= cutoff) {
          this.buckets.delete(bucketKey);
        }
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, limit - history.length),
      resetAtMs: (history[0] ?? now) + windowMs,
    };
  }
}

export const rateLimiter: RateLimiter = new InMemorySlidingWindowLimiter();
