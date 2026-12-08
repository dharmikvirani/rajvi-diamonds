'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Lock, Mail, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [mfa, setMfa] = useState<{ setup?: { factorId: string; secret: string } } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please provide your administrator email and password.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          email,
          password,
          ...(mfa ? { code, factorId: mfa.setup?.factorId } : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Authentication failed. Please verify credentials.');
      }

      if (data.mfaRequired) {
        setMfa({ setup: data.setup });
        return;
      }
      window.location.href = '/admin';
    } catch (err: any) {
      setError(err.message || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#11100E] flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="max-w-md w-full bg-[#181714] border border-rajvi-borderDark/80 p-8 sm:p-10 rounded-sm shadow-luxuryDark">
        {/* Brand Logo */}
        <div className="text-center mb-8">
          <div className="relative h-16 w-52 sm:w-56 mx-auto mb-4 flex items-center justify-center overflow-hidden">
            <Image
              src="/rajvi-diamonds-logo-light.png"
              alt="Rajvi Diamonds"
              width={1089}
              height={840}
              priority
              className="object-contain h-full w-auto mx-auto"
            />
          </div>
          <span className="text-[11px] font-sans uppercase tracking-[0.25em] text-rajvi-gold font-medium block">
            Authorized Personnel Only
          </span>
          <h2 className="font-serif text-2xl text-rajvi-offWhite font-normal mt-1.5">
            Management Portal
          </h2>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-sm bg-red-950/40 border border-red-800/50 flex items-start gap-3 text-red-300 text-[13px] font-sans">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {mfa ? (
            <div>
              {mfa.setup && (
                <p className="mb-4 text-sm text-rajvi-offWhite">
                  Add Rajvi Diamonds to your authenticator app using this setup key.
                  <code className="mt-2 block break-all select-all">{mfa.setup.secret}</code>
                </p>
              )}
              <label htmlFor="admin-code" className="mb-2 block text-sm text-rajvi-offWhite">
                Authenticator code
              </label>
              <input
                id="admin-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className="w-full rounded-sm border border-rajvi-borderDark bg-[#1F1E1A] px-4 py-2.5 text-rajvi-offWhite"
              />
              <button
                type="button"
                className="mt-3 text-sm text-rajvi-gold"
                onClick={() => { setMfa(null); setCode(''); setError(null); }}
              >
                Back to sign-in
              </button>
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5"
                >
                  Admin email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-rajvi-offWhite/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    name="email"
                    type="text"
                    placeholder="admin@rajvidiamonds.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-rajvi-offWhite/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    name="password"
                    type="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                  />
                </div>
              </div>

            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-6 bg-rajvi-gold hover:bg-rajvi-goldLight text-rajvi-black text-[13px] font-sans uppercase tracking-widest font-semibold rounded-sm transition-all shadow-sm disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>{mfa ? 'Verify code' : 'Sign in'}</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-rajvi-borderDark/60 text-center">
          <p className="text-[11px] text-rajvi-muted">
            Protected administrative portal. Authorized personnel only.
          </p>
        </div>
      </div>
    </div>
  );
}
