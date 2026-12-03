'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { generateWhatsAppUrl } from '@/lib/utils';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface HeroSectionProps {
  heading?: string;
  subtitle?: string;
  badge?: string;
  imageUrl?: string;
  imageAlt?: string;
  buttons?: { label: string; href: string; variant?: string }[];
  items?: { id?: string; title: string; highlight: string; icon?: string }[];
  whatsappNumber?: string;
}

export default function HeroSection({
  heading = 'Beyond the Ordinary Cut.',
  subtitle = 'Precision-crafted fancy-cut diamonds for exceptional jewellery creations.',
  badge = 'Surat, India • Direct Diamond Manufacturer',
  imageUrl,
  imageAlt = 'Rajvi Diamonds Rose Octagone Fancy Cut Macro Facets',
  buttons,
  items,
  whatsappNumber = '',
}: HeroSectionProps) {
  const heroDiamondImage =
    imageUrl &&
    imageUrl.trim() !== '' &&
    !imageUrl.includes('unsplash.com') &&
    !imageUrl.includes('tef2et2mdtlcxvp3yvlb')
      ? imageUrl.trim()
      : 'https://res.cloudinary.com/b2fsbbzr/image/upload/v1794978442/rose-octagone-cut.png';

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

  const defaultItems = [
    { title: 'Rose Octagone', highlight: '8-Fold Dome' },
    { title: 'Tulip Cut', highlight: 'Botanical Silhouette' },
    { title: 'Calibrated Parcels', highlight: 'Precision Sizing' },
  ];

  const hallmarkPills = items && items.length > 0 ? items : defaultItems;
  const whatsappDirectUrl = whatsappNumber
    ? generateWhatsAppUrl({ phoneNumber: whatsappNumber })
    : '/contact';

  return (
    <section className="relative flex items-center bg-[#F7F5F0] text-[#111111] py-16 sm:py-20 lg:py-24 border-b border-rajvi-borderLight overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Editorial Positioning & Primary CTA */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <span className="text-[11px] uppercase tracking-[0.28em] text-rajvi-goldMuted font-semibold mb-5">
              {badge}
            </span>

            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-normal tracking-tight text-[#111111] leading-[1.08] mb-6">
              {heading}
            </h1>

            <p className="text-[#777777] text-base sm:text-lg font-normal max-w-xl mb-9 leading-relaxed">
              {subtitle}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mb-10">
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

            {/* Clean Hallmark Grid (No orphan wrapping dots) */}
            <div className="pt-6 border-t border-rajvi-borderLight w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
              {hallmarkPills.map((pill, pIdx) => (
                <div key={pIdx} className="space-y-0.5">
                  <span className="block text-xs font-semibold text-[#111111] tracking-wide">
                    {pill.title}
                  </span>
                  <span className="block text-xs text-[#777777]">{pill.highlight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Primary Diamond Showcase */}
          <div className="lg:col-span-5">
            <div className="relative aspect-square w-full overflow-hidden bg-white border border-rajvi-borderLight p-3 shadow-sm group">
              <div className="relative w-full h-full overflow-hidden bg-[#F7F5F0]">
                <Image
                  src={heroDiamondImage}
                  alt={imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/65 via-transparent to-transparent" />

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 p-3.5 bg-white/95 backdrop-blur-sm border border-rajvi-borderLight">
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-[0.2em] text-rajvi-goldMuted font-semibold">
                      Signature Cut
                    </span>
                    <span className="block font-serif text-lg text-[#111111] truncate">
                      Rose Octagone
                    </span>
                  </div>
                  <a
                    href="/collections/rose-octagone"
                    className="shrink-0 px-3.5 py-2 bg-[#111111] hover:bg-rajvi-gold text-white hover:text-[#111111] text-[10px] uppercase tracking-widest font-semibold transition-colors"
                  >
                    View Cut
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
