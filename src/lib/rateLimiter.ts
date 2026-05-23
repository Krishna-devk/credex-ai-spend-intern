// =========================================================================
// Credex AI Spend Audit Platform - CP6 Abuse Protection Rate Limiter
// =========================================================================

import { NextRequest } from 'next/server';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

// In-memory cache for IP address request logs
const ipCache = new Map<string, RateLimitRecord>();

const LIMIT = 10;
const WINDOW_MS = 60 * 1000; // 1 minute window

/**
 * Checks if a client IP address has exceeded the rate-limiting threshold.
 * Upholds CP6 (Reject traffic > 10 requests/min from a single IP signature).
 * 
 * @param req NextRequest instance
 * @returns boolean true if rate limited, false otherwise
 */
export function isRateLimited(req: NextRequest): boolean {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 
             req.headers.get('x-real-ip') || 
             '127.0.0.1';

  const now = Date.now();
  const record = ipCache.get(ip);

  if (!record) {
    ipCache.set(ip, {
      count: 1,
      resetTime: now + WINDOW_MS
    });
    return false;
  }

  if (now > record.resetTime) {
    // Window expired, reset log
    ipCache.set(ip, {
      count: 1,
      resetTime: now + WINDOW_MS
    });
    return false;
  }

  // Window active, check count
  record.count += 1;
  if (record.count > LIMIT) {
    return true;
  }

  return false;
}
