'use client';

import React, { useMemo, useState } from 'react';
import { MessageCircle, Mail, Copy, Check, ImagePlus } from 'lucide-react';
import {
  buildCustomDiamondInquiryMessage,
  buildMailtoUrl,
  generateWhatsAppUrl,
} from '@/lib/utils';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface CustomCuttingSectionProps {
  whatsappNumber?: string;
  contactEmail?: string;
  compact?: boolean;
}

export default function CustomCuttingSection({
  whatsappNumber = '',
  contactEmail = 'rajvidiamonds@gmail.com',
  compact = false,
}: CustomCuttingSectionProps) {
  const [shape, setShape] = useState('');
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [clarity, setClarity] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const structuredMessage = useMemo(() => {
    return buildCustomDiamondInquiryMessage({
      shape: shape || 'Custom Fancy Cut',
      size: size || 'To be discussed',
      color,
      clarity,
      quantity,
      additionalRequirements,
    });
  }, [shape, size, color, clarity, quantity, additionalRequirements]);

  const validateBeforeSend = (): boolean => {
    if (!shape.trim()) {
      setValidationError('Please enter the required diamond shape or silhouette.');
      return false;
    }
    if (!size.trim()) {
      setValidationError('Please specify the required millimeter size or dimensions.');
      return false;
    }
    if (quantity.trim() && Number(quantity) <= 0) {
      setValidationError('Please enter a valid positive quantity.');
      return false;
    }
    setValidationError(null);
    return true;
  };

  const whatsappUrl = useMemo(() => {
    if (!whatsappNumber) return '';
    return generateWhatsAppUrl({
      phoneNumber: whatsappNumber,
      customMessage: structuredMessage,
    });
  }, [whatsappNumber, structuredMessage]);

  const emailSubject = `Custom Diamond Inquiry - ${shape.trim() || 'Bespoke Cut'}`;
  const emailUrl = useMemo(() => {
    return buildMailtoUrl(contactEmail, emailSubject, structuredMessage);
  }, [contactEmail, emailSubject, structuredMessage]);

  const handleActionClick = (e: React.MouseEvent<HTMLAnchorElement>, channel: 'whatsapp' | 'email') => {
    if (!validateBeforeSend()) {
      e.preventDefault();
      return;
    }
    trackAnalyticsEvent('custom_diamond_inquiry', {
      channel,
      shape: shape.trim(),
    });
    trackAnalyticsEvent(
      channel === 'whatsapp' ? 'whatsapp_inquiry_click' : 'email_inquiry_click',
      { source: 'custom_diamond_inquiry' }
    );
  };

  const handleCopy = async () => {
    if (!validateBeforeSend()) return;
    try {
      await navigator.clipboard.writeText(structuredMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const content = (
    <div id="custom-cutting" className="scroll-mt-28 bg-white border border-rajvi-borderLight p-6 sm:p-10 lg:p-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Editorial Introduction */}
        <div className="lg:col-span-5 space-y-5">
          <span className="text-[11px] uppercase tracking-[0.25em] text-rajvi-goldMuted font-semibold block">
            Custom Diamond Requirements
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#111111] tracking-tight leading-tight">
            Bespoke Silhouettes &amp; Calibrated Parcels
          </h2>
          <p className="text-sm text-[#777777] leading-relaxed">
            Require a specific outline, matched pair, or millimeter-calibrated parcel tailored to your jewellery setting? Specify your parameters to send a structured trade requirement directly via WhatsApp or Email.
          </p>

          <div className="border-t border-rajvi-lightGrey pt-5 space-y-3 text-xs text-[#777777]">
            <div className="flex items-start gap-2.5">
              <ImagePlus className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-[#111111] font-medium">Reference Photos or CAD Sketches:</strong>{' '}
                After opening WhatsApp or your email app using the buttons on the right, you can attach reference images or CAD drawings directly before sending.
              </p>
            </div>
            <p className="text-[11px] text-[#777777]">
              Business Email:{' '}
              <a
                href={`mailto:${contactEmail}`}
                className="text-[#111111] font-medium hover:text-rajvi-gold underline"
              >
                {contactEmail}
              </a>
            </p>
          </div>
        </div>

        {/* Right Column: Structured Custom Inquiry Builder */}
        <div className="lg:col-span-7 space-y-4">
          {validationError && (
            <div
              role="alert"
              className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm"
            >
              {validationError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="custom-shape"
                className="block text-[11px] uppercase tracking-wider text-[#111111] font-semibold mb-1.5"
              >
                Required Diamond Shape <span className="text-red-600">*</span>
              </label>
              <input
                id="custom-shape"
                name="custom_shape"
                type="text"
                value={shape}
                onChange={(e) => setShape(e.target.value)}
                placeholder="e.g. Octagon Rose Cut, Tulip, Shield"
                className="w-full px-3.5 py-2.5 text-xs bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] placeholder:text-[#777777]/70 focus:outline-none focus:border-rajvi-gold"
              />
            </div>

            <div>
              <label
                htmlFor="custom-size"
                className="block text-[11px] uppercase tracking-wider text-[#111111] font-semibold mb-1.5"
              >
                Required Size (mm) <span className="text-red-600">*</span>
              </label>
              <input
                id="custom-size"
                name="custom_size"
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="e.g. 5.0 mm or 6.0 x 4.2 mm"
                className="w-full px-3.5 py-2.5 text-xs bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] placeholder:text-[#777777]/70 focus:outline-none focus:border-rajvi-gold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="custom-color"
                className="block text-[11px] uppercase tracking-wider text-[#111111] font-semibold mb-1.5"
              >
                Color
              </label>
              <input
                id="custom-color"
                name="custom_color"
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. D–F or D"
                className="w-full px-3.5 py-2.5 text-xs bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] placeholder:text-[#777777]/70 focus:outline-none focus:border-rajvi-gold"
              />
            </div>

            <div>
              <label
                htmlFor="custom-clarity"
                className="block text-[11px] uppercase tracking-wider text-[#111111] font-semibold mb-1.5"
              >
                Clarity
              </label>
              <input
                id="custom-clarity"
                name="custom_clarity"
                type="text"
                value={clarity}
                onChange={(e) => setClarity(e.target.value)}
                placeholder="e.g. VVS1–VS1"
                className="w-full px-3.5 py-2.5 text-xs bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] placeholder:text-[#777777]/70 focus:outline-none focus:border-rajvi-gold"
              />
            </div>

            <div>
              <label
                htmlFor="custom-quantity"
                className="block text-[11px] uppercase tracking-wider text-[#111111] font-semibold mb-1.5"
              >
                Quantity
              </label>
              <input
                id="custom-quantity"
                name="custom_quantity"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 10"
                className="w-full px-3.5 py-2.5 text-xs bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] placeholder:text-[#777777]/70 focus:outline-none focus:border-rajvi-gold"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="custom-notes"
              className="block text-[11px] uppercase tracking-wider text-[#111111] font-semibold mb-1.5"
            >
              Additional Requirements
            </label>
            <textarea
              id="custom-notes"
              name="custom_notes"
              rows={3}
              value={additionalRequirements}
              onChange={(e) => setAdditionalRequirements(e.target.value)}
              placeholder="Matched pair requirements, parcel tolerance, bezel depth, or delivery destination..."
              className="w-full px-3.5 py-2.5 text-xs bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] placeholder:text-[#777777]/70 focus:outline-none focus:border-rajvi-gold"
            />
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => handleActionClick(e, 'whatsapp')}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#111111] hover:bg-[#24221E] text-white text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp Inquiry</span>
              </a>
            )}

            <a
              href={emailUrl}
              onClick={(e) => handleActionClick(e, 'email')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-rajvi-gold hover:bg-rajvi-goldLight text-[#111111] text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Email Inquiry</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 px-4 py-3.5 bg-[#F7F5F0] border border-rajvi-borderLight hover:border-rajvi-gold text-[#111111] text-xs uppercase tracking-wider font-medium rounded-sm transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-rajvi-gold" />
                  <span>Copy Inquiry</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (compact) {
    return content;
  }

  return (
    <section className="py-20 sm:py-24 bg-[#F7F5F0] border-t border-rajvi-borderLight">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{content}</div>
    </section>
  );
}
