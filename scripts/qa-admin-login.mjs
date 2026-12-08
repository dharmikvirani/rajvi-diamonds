export function signInQaAdmin(baseUrl, env) {
  const { ADMIN_QA_EMAIL, ADMIN_QA_PASSWORD, ADMIN_QA_TOTP_CODE } = env;
  const url = new URL('/api/admin/auth', baseUrl);
  const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  const localPassword = isLocal && !ADMIN_QA_PASSWORD ? env.ADMIN_SECRET_KEY : undefined;
  const password = ADMIN_QA_PASSWORD || localPassword;
  if (!password || (!localPassword && (!ADMIN_QA_EMAIL || !ADMIN_QA_TOTP_CODE))) {
    throw new Error('Set ADMIN_QA_EMAIL, ADMIN_QA_PASSWORD and a current ADMIN_QA_TOTP_CODE for an enrolled admin.');
  }

  return fetch(url, {
    method: 'POST',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'login',
      email: ADMIN_QA_EMAIL || 'local-admin@example.invalid',
      password,
      code: ADMIN_QA_TOTP_CODE,
    }),
  });
}
