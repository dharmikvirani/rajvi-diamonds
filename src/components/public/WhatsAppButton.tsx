'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { generateWhatsAppUrl } from '@/lib/utils';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface WhatsAppButtonProps {
  phoneNumber: string;
  diamondName?: string;
  collectionName?: string | null;
  selectedSize?: string | number | null;
  customSize?: string | null;
  color?: string | null;
  clarity?: string | null;
  quantity?: string | number | null;
  additionalRequirements?: string | null;
  pageUrl?: string | null;
  customMessage?: string;
  variant?: 'floating' | 'primary' | 'outline' | 'header';
  className?: string;
  label?: string;
  source?: string;
}

export default function WhatsAppButton({
  phoneNumber,
  diamondName,
  collectionName,
  selectedSize,
  customSize,
  color,
  clarity,
  quantity,
  additionalRequirements,
  pageUrl,
  customMessage,
  variant = 'primary',
  className = '',
  label,
  source = 'button',
}: WhatsAppButtonProps) {
  const hasPhone = Boolean(phoneNumber && phoneNumber.trim() !== '');

  const handleClick = () => {
    trackAnalyticsEvent('whatsapp_inquiry_click', {
      source,
      diamond_name: diamondName || undefined,
      collection: collectionName || undefined,
    });
  };

  if (!hasPhone) {
    if (variant === 'floating') return null;

    if (variant === 'header') {
      return (
        <a
          href="/contact"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-rajvi-gold/50 text-rajvi-textDark hover:text-[#111111] hover:bg-rajvi-gold hover:border-rajvi-gold text-[11px] font-semibold tracking-wider uppercase transition-colors ${className}`}
        >
          <MessageCircle className="w-3.5 h-3.5 text-rajvi-gold" />
          <span>{label || 'WhatsApp Inquiry'}</span>
        </a>
      );
    }

    if (variant === 'outline') {
      return (
        <a
          href="/contact"
          className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm border border-rajvi-gold text-rajvi-textDark hover:bg-rajvi-gold hover:text-[#111111] text-xs uppercase tracking-widest font-semibold transition-colors ${className}`}
        >
          <MessageCircle className="w-4 h-4 text-rajvi-gold" />
          <span>{label || 'WhatsApp Inquiry'}</span>
        </a>
      );
    }

    return (
      <a
        href="/contact"
        className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-rajvi-gold hover:bg-rajvi-goldLight text-[#111111] text-xs uppercase tracking-widest font-semibold transition-colors shadow-sm ${className}`}
      >
        <MessageCircle className="w-4 h-4" />
        <span>{label || 'WhatsApp Inquiry'}</span>
      </a>
    );
  }

  const url = generateWhatsAppUrl({
    phoneNumber,
    diamondName,
    collectionName,
    selectedSize,
    customSize,
    color,
    clarity,
    quantity,
    additionalRequirements,
    pageUrl,
    customMessage,
  });

  if (variant === 'floating') {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        aria-label="WhatsApp Inquiry"
        title="WhatsApp Inquiry"
        className={`fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 bg-[#111111] hover:bg-[#1E1D1A] text-white border border-rajvi-gold/40 px-3.5 py-2.5 rounded-full shadow-lg transition-transform duration-200 hover:scale-105 ${className}`}
      >
        <MessageCircle className="w-4 h-4 text-[#25D366]" />
        <span className="text-[11px] font-semibold uppercase tracking-wider hidden lg:inline">
          WhatsApp
        </span>
      </a>
    );
  }

  if (variant === 'header') {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-rajvi-gold/60 text-rajvi-textDark hover:text-[#111111] hover:bg-rajvi-gold hover:border-rajvi-gold text-[11px] font-semibold tracking-wider uppercase transition-colors ${className}`}
      >
        <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
        <span>{label || 'WhatsApp Inquiry'}</span>
      </a>
    );
  }

  if (variant === 'outline') {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm border border-rajvi-gold text-rajvi-textDark hover:bg-rajvi-gold hover:text-[#111111] text-xs uppercase tracking-widest font-semibold transition-colors ${className}`}
      >
        <MessageCircle className="w-4 h-4 text-[#25D366]" />
        <span>{label || 'WhatsApp Inquiry'}</span>
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-[#111111] hover:bg-[#24221E] text-white border border-[#111111] text-xs uppercase tracking-widest font-semibold transition-colors shadow-sm ${className}`}
    >
      <MessageCircle className="w-4 h-4 text-[#25D366]" />
      <span>{label || 'WhatsApp Inquiry'}</span>
    </a>
  );
}
