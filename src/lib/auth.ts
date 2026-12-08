import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createAdminClient, createClient, isSupabaseConfigured } from './supabase';

export const ADMIN_COOKIE_NAME = 'rajvi_admin_session';
export const LOCAL_SESSION_SECONDS = 60 * 60;

export interface AuthSession {
  isAdmin: boolean;
  email?: string;
}

export function localAdminSecret(): string | undefined {
  if (process.env.NODE_ENV !== 'development' || isSupabaseConfigured()) return;
  const secret = process.env.ADMIN_SECRET_KEY;
  if (secret && secret.length >= 32) return secret;
}

export function safeEqual(value: string, expected: string): boolean {
  const left = Buffer.from(value);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function signLocalAdminSession(secret: string): string {
  const timestamp = Date.now().toString();
  const signature = createHmac('sha256', secret).update(timestamp).digest('hex');
  return `local:${timestamp}:${signature}`;
}

export async function isActiveAdmin(userId: string): Promise<boolean> {
  const adminDb = createAdminClient();
  if (!adminDb) return false;

  const { data, error } = await adminDb
    .from('admin_users')
    .select('id')
    .eq('auth_user_id', userId)
    .eq('is_active', true)
    .limit(1)
    .maybeSingle();

  return !error && Boolean(data);
}

export async function getAdminSession(): Promise<AuthSession> {
  const token = (await cookies()).get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return { isAdmin: false };

  const secret = localAdminSecret();
  if (secret && token.startsWith('local:')) {
    const match = /^local:(\d{13}):([a-f0-9]{64})$/.exec(token);
    if (match) {
      const [, timestamp, signature] = match;
      const age = Date.now() - Number(timestamp);
      const expected = createHmac('sha256', secret).update(timestamp).digest('hex');
      if (age >= 0 && age < LOCAL_SESSION_SECONDS * 1000 && safeEqual(signature, expected)) {
        return { isAdmin: true, email: 'Local administrator' };
      }
    }
    return { isAdmin: false };
  }

  const supabase = createClient();
  if (!supabase) return { isAdmin: false };

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user || !user.factors?.some(({ status }) => status === 'verified')) {
      return { isAdmin: false };
    }

    // Auth has verified the JWT above. Read its assurance level from the same token.
    const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
    if (claims.aal === 'aal2' && await isActiveAdmin(user.id)) {
      return { isAdmin: true, email: user.email };
    }
  } catch {
    return { isAdmin: false };
  }

  return { isAdmin: false };
}
