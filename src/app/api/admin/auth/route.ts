import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  LOCAL_SESSION_SECONDS,
  isActiveAdmin,
  localAdminSecret,
  safeEqual,
  signLocalAdminSession,
} from '@/lib/auth';
import { consumeRequestLimit, isSameOrigin } from '@/lib/request-security';
import { createClient } from '@/lib/supabase';

function fail(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

function authenticated(token: string, maxAge: number) {
  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge,
  });
  return response;
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return fail('Invalid request origin', 403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return fail('Expected JSON', 415);
  }

  try {
    const body = await request.json().catch(() => null);
    if (body?.action === 'logout') {
      const response = NextResponse.json({ success: true });
      response.cookies.delete(ADMIN_COOKIE_NAME);
      return response;
    }
    if (body?.action !== 'login') return fail('Invalid action', 400);

    const { email, password, code, factorId } = body;
    if (typeof email !== 'string' || !email.trim() || email.length > 254 ||
        typeof password !== 'string' || !password || password.length > 1024 ||
        (code !== undefined && (typeof code !== 'string' || !/^\d{6}$/.test(code))) ||
        (factorId !== undefined && (typeof factorId !== 'string' || factorId.length > 64))) {
      return fail('Invalid sign-in details', 400);
    }
    if (!await consumeRequestLimit(request, 'admin-login', 10)) {
      return fail('Too many sign-in attempts. Try again in one minute.', 429);
    }

    const secret = localAdminSecret();
    if (secret && safeEqual(password, secret)) {
      return authenticated(signLocalAdminSession(secret), LOCAL_SESSION_SECONDS);
    }

    const supabase = createClient();
    if (!supabase) return fail('Invalid administrator credentials', 401);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error || !data.session || !data.user || !await isActiveAdmin(data.user.id)) {
      return fail('Invalid administrator credentials', 401);
    }

    const factorList = await supabase.auth.mfa.listFactors();
    if (factorList.error || !factorList.data) return fail('Could not check your authenticator.', 503);

    const factors = factorList.data.all;
    const verified = factors.filter((factor) => factor.status === 'verified');
    const totp = verified.find((factor) => factor.factor_type === 'totp');

    if (verified.length && !totp) {
      return fail('This administrator account needs an authenticator app configured in Supabase.', 403);
    }

    if (!code && totp) {
      return NextResponse.json({ success: true, mfaRequired: true });
    }
    if (!code) {
      const enrollment = await supabase.auth.mfa.enroll({ factorType: 'totp', issuer: 'Rajvi Diamonds' });
      if (enrollment.error || !enrollment.data) return fail('Could not set up an authenticator app.', 503);
      return NextResponse.json({
        success: true,
        mfaRequired: true,
        setup: { factorId: enrollment.data.id, secret: enrollment.data.totp.secret },
      }, { headers: { 'Cache-Control': 'no-store' } });
    }

    const factor = totp ?? factors.find((candidate) =>
      candidate.id === factorId && candidate.factor_type === 'totp' && candidate.status === 'unverified'
    );
    if (!factor) return fail('Restart sign-in to set up your authenticator app.', 400);

    const verification = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
    if (verification.error || !verification.data) return fail('Invalid authenticator code', 401);

    return authenticated(verification.data.access_token, verification.data.expires_in);
  } catch {
    return fail('Admin sign-in is temporarily unavailable.', 503);
  }
}
