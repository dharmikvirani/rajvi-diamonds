import { createHash } from 'node:crypto';
import { NextRequest } from 'next/server';
import { createAdminClient, isSupabaseConfigured } from './supabase';

type RateLimitScope = 'admin-login' | 'inquiry';

const windowMs = 60_000;
const localWindows = new Map<string, { expiresAt: number; count: number }>();

export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  return (!origin || origin === request.nextUrl.origin)
    && request.headers.get('sec-fetch-site') !== 'cross-site';
}

export async function consumeRequestLimit(
  request: NextRequest,
  scope: RateLimitScope,
  limit: number,
): Promise<boolean> {
  const forwarded = process.env.VERCEL
    ? request.headers.get('x-vercel-forwarded-for')
    : request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() || 'unknown';
  const key = createHash('sha256').update(`${scope}:${ip}`).digest('hex');
  const supabase = createAdminClient();

  if (supabase) {
    const { data, error } = await supabase.rpc('consume_request_limit', {
      p_key: key,
      p_limit: limit,
    });
    if (error || typeof data !== 'boolean') throw new Error('Request limiter unavailable');
    return data;
  }

  if (isSupabaseConfigured() || process.env.VERCEL) throw new Error('Request limiter unavailable');

  const now = Date.now();
  localWindows.forEach((window, windowKey) => {
    if (window.expiresAt <= now) localWindows.delete(windowKey);
  });
  const window = localWindows.get(key) ?? { expiresAt: now + windowMs, count: 0 };
  if (window.count >= limit) return false;
  window.count++;
  localWindows.set(key, window);
  return true;
}
