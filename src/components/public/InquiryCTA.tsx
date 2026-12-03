'use client';

import React from 'react';
import WhatsAppButton from './WhatsAppButton';
import { Mail } from 'lucide-react';
import { buildMailtoUrl } from '@/lib/utils';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface InquiryCTAProps {
  whatsappNumber?: string;
  contactEmail?: string;
  title?: string;
  subtitle?: string;
  badge?: string;
  description?: string;
  whatsappLabel?: string;
  contactLabel?: string;
  contactHref?: string;
}

export default function InquiryCTA({
  whatsappNumber = '',
  contactEmail = 'rajvidiamonds@gmail.com',
  title = 'Looking for Something Exceptional?',
  badge = 'Direct Trade Inquiries',
  description = 'Connect directly with Rajvi Diamonds via WhatsApp or Email to confirm availability, millimeter calibration, and delivery details.',
  whatsappLabel = 'WhatsApp Inquiry',
}: InquiryCTAProps) {
  const emailHref = buildMailtoUrl(
    contactEmail,
    'Diamond Inquiry - Rajvi Diamonds',
    'Hello Rajvi Diamonds,\n\nI would like to inquire about your fancy-cut diamond collections. Please share availability and trade details.\n\nThank you.'
  );

  return (
    <section className="bg-white text-[#111111] py-20 sm:py-24 border-t border-rajvi-borderLight">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span className="text-[11px] uppercase tracking-[0.25em] text-rajvi-goldMuted font-semibold block mb-3">
          {badge}
        </span>

        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#111111] font-normal tracking-tight mb-5 leading-tight">
          {title}
        </h2>

        <p className="text-[#777777] text-sm sm:text-base max-w-xl mx-auto mb-9 leading-relaxed">
          {description}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <WhatsAppButton
            phoneNumber={whatsappNumber}
            variant="primary"
            label={whatsappLabel?.replace(/enquiry/gi, 'Inquiry') || 'WhatsApp Inquiry'}
            source="inquiry_cta"
            className="w-full sm:w-auto px-8 py-4"
          />

          <a
            href={emailHref}
            onClick={() =>
              trackAnalyticsEvent('email_inquiry_click', { source: 'inquiry_cta' })
            }
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 border border-rajvi-gold bg-[#F7F5F0] hover:bg-rajvi-gold text-[#111111] font-semibold text-xs uppercase tracking-widest rounded-sm transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Email Inquiry</span>
          </a>
        </div>

        <p className="mt-5 text-xs text-[#777777]">
          Direct Email:{' '}
          <a
            href={`mailto:${contactEmail}`}
            className="text-[#111111] font-medium hover:text-rajvi-gold underline"
          >
            {contactEmail}
          </a>{' '}
          • Typical response within 24 business hours.
        </p>
      </div>
    </section>
  );
}
