'use client';

import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { generateWhatsAppUrl } from '@/lib/utils';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface HeroSectionProps {
  heading?: string;
  subtitle?: string;
  badge?: string;
  buttons?: { label: string; href: string; variant?: string }[];
  items?: { id?: string; title: string; highlight: string; icon?: string }[];
  whatsappNumber?: string;
}

export default function HeroSection({
  heading = 'Beyond the Ordinary Cut.',
  subtitle = 'Precision-crafted fancy-cut diamonds for exceptional jewellery creations.',
  badge = 'Surat, India • Direct Diamond Manufacturer',
  buttons,
  items,
  whatsappNumber = '',
}: HeroSectionProps) {
  const defaultButtons = [
    { label: 'Explore Diamond Collections', href: '/collections', variant: 'primary' },
    { label: 'WhatsApp Inquiry', href: '/contact', variant: 'outline' },
  ];

  const actionButtons =
    buttons && buttons.length > 0
      ? buttons.map((b, idx) => ({
          ...b,
          label:
            idx === 0 && (b.label === 'Explore Collections' || !b.label)
              ? 'Explore Diamond Collections'
              : b.label.replace(/enquiry/gi, 'Inquiry').replace(/Enquire Now/gi, 'WhatsApp Inquiry'),
        }))
      : defaultButtons;

  const highlights = items?.filter((item) => item.title?.trim()) ?? [];
  const whatsappDirectUrl = whatsappNumber
    ? generateWhatsAppUrl({ phoneNumber: whatsappNumber })
    : '/contact';

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden border-b border-rajvi-borderLight bg-rajvi-offWhite px-6 py-20 text-center text-rajvi-textDark sm:px-10 sm:py-24 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,#fffdf8_0%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 -z-10 border border-rajvi-gold/25 sm:inset-5 lg:inset-7"
      />

      <div className="mx-auto flex max-w-5xl flex-col items-center">
        {badge && (
          <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-rajvi-goldMuted">
            {badge}
          </p>
        )}

        <h1
          id="hero-heading"
          className="text-balance font-serif text-5xl font-normal leading-[0.98] tracking-tight sm:text-6xl lg:text-8xl"
        >
          {heading}
        </h1>

        <div aria-hidden="true" className="my-6 flex items-center gap-2.5 text-rajvi-gold sm:my-7">
          <span className="h-px w-8 bg-current opacity-60" />
          <span className="h-1.5 w-1.5 rotate-45 border border-current" />
          <span className="h-px w-8 bg-current opacity-60" />
        </div>

        <p className="max-w-xl text-pretty text-base leading-relaxed text-rajvi-textMuted sm:text-lg">
          {subtitle}
        </p>

        <div className="mt-8 flex w-full max-w-xs flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4">
          {actionButtons.map((btn, bIdx) => {
            const isPrimary = btn.variant === 'primary' || bIdx === 0;
            const isWhatsAppOutline =
              !isPrimary && whatsappNumber && btn.label.toLowerCase().includes('whatsapp');
            const href = isWhatsAppOutline
              ? whatsappDirectUrl
              : btn.href || (isPrimary ? '/collections' : '/contact');

            return (
              <a
                key={bIdx}
                href={href}
                target={isWhatsAppOutline ? '_blank' : undefined}
                rel={isWhatsAppOutline ? 'noopener noreferrer' : undefined}
                onClick={() => {
                  if (isWhatsAppOutline) {
                    trackAnalyticsEvent('whatsapp_inquiry_click', { source: 'hero' });
                  }
                }}
                className={`inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-xs uppercase tracking-[0.18em] font-semibold transition-colors rounded-sm text-center ${
                  isPrimary
                    ? 'bg-[#111111] hover:bg-rajvi-gold text-white hover:text-[#111111]'
                    : 'border border-rajvi-borderLight bg-white hover:border-rajvi-gold text-[#111111]'
                }`}
              >
                {!isPrimary && <MessageCircle className="w-4 h-4 text-[#25D366]" />}
                <span>{btn.label}</span>
                {isPrimary && <ArrowRight className="w-4 h-4" />}
              </a>
            );
          })}
        </div>

        <a
          href="/contact#custom-cutting"
          className="group mt-5 inline-flex items-center justify-center gap-2 px-2 py-2 text-sm font-medium text-rajvi-textDark underline decoration-rajvi-gold underline-offset-4 transition-colors hover:text-rajvi-goldMuted"
        >
          Request a Custom Cut
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-rajvi-goldMuted transition-transform group-hover:translate-x-0.5" />
        </a>

        {highlights.length > 0 && (
          <ul className="mt-8 flex w-full max-w-2xl flex-col justify-center gap-4 border-t border-rajvi-borderLight pt-6 sm:flex-row sm:flex-wrap sm:gap-8">
            {highlights.map((pill, index) => (
              <li key={pill.id ?? index} className="space-y-0.5">
                <span className="block text-xs font-semibold tracking-wide">{pill.title}</span>
                <span className="block text-xs text-rajvi-textMuted">{pill.highlight}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
