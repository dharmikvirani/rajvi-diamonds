'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  X,
  Trash2,
  MessageCircle,
  Mail,
  Copy,
  Check,
  BookmarkCheck,
  AlertCircle,
} from 'lucide-react';
import { useInquiryShortlist } from './InquiryShortlistProvider';
import {
  buildBulkInquiryMessage,
  buildMailtoUrl,
  generateWhatsAppUrl,
} from '@/lib/utils';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface InquiryShortlistDrawerProps {
  whatsappNumber: string;
  contactEmail: string;
}

export default function InquiryShortlistDrawer({
  whatsappNumber,
  contactEmail,
}: InquiryShortlistDrawerProps) {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateItem,
    removeItem,
    clearList,
  } = useInquiryShortlist();

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const bulkMessage = useMemo(() => {
    if (items.length === 0) return '';
    return buildBulkInquiryMessage(
      items.map((item) => ({
        diamondName: item.diamondName,
        collectionName: item.collectionName,
        selectedSize: item.selectedSize,
        customSize: item.customSize,
        color: item.color,
        clarity: item.clarity,
        quantity: item.quantity,
        additionalRequirements: item.additionalRequirements,
        productUrl: item.productUrl,
      }))
    );
  }, [items]);

  const whatsappHref = useMemo(() => {
    if (!whatsappNumber || items.length === 0) return '';
    return generateWhatsAppUrl({
      phoneNumber: whatsappNumber,
      customMessage: bulkMessage,
    });
  }, [whatsappNumber, items.length, bulkMessage]);

  const emailSubject =
    items.length === 1
      ? `Diamond Inquiry - ${items[0].diamondName}`
      : `Diamond Inquiry - ${items.length} Selected Cuts`;

  const emailHref = useMemo(() => {
    if (!contactEmail || items.length === 0) return '';
    return buildMailtoUrl(contactEmail, emailSubject, bulkMessage);
  }, [contactEmail, emailSubject, items.length, bulkMessage]);

  const isLongMessage = whatsappHref.length > 1800 || emailHref.length > 1800;

  const handleCopy = async () => {
    if (!bulkMessage) return;
    try {
      await navigator.clipboard.writeText(bulkMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      onClick={closeDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="My Inquiry List"
    >
      <div
        className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-rajvi-borderLight"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-rajvi-borderLight flex items-center justify-between bg-[#F7F5F0]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white border border-rajvi-gold/40 flex items-center justify-center text-rajvi-gold">
              <BookmarkCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif text-xl text-rajvi-textDark font-normal">
                My Inquiry List ({items.length})
              </h2>
              <p className="text-[11px] text-rajvi-textMuted">
                Combine multiple diamond cuts into one WhatsApp or Email inquiry.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close Inquiry List"
            className="p-2 rounded-sm text-rajvi-textMuted hover:text-rajvi-textDark hover:bg-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {items.length === 0 ? (
            <div className="text-center py-16 px-4">
              <BookmarkCheck className="w-10 h-10 text-rajvi-gold/60 mx-auto mb-3" />
              <h3 className="font-serif text-xl text-rajvi-textDark mb-2">
                Your Inquiry List is Empty
              </h3>
              <p className="text-xs text-rajvi-textMuted max-w-xs mx-auto leading-relaxed mb-6">
                Browse our diamond catalogue and select &ldquo;Add to Inquiry&rdquo; on any cut to send a consolidated trade inquiry.
              </p>
              <a
                href="/collections"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center px-6 py-3 bg-rajvi-black text-white text-xs uppercase tracking-widest font-medium hover:bg-rajvi-gold hover:text-rajvi-black transition-colors rounded-sm"
              >
                Explore Diamond Collections
              </a>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest text-rajvi-textMuted font-semibold">
                  Selected Diamond Cuts
                </span>
                <button
                  type="button"
                  onClick={clearList}
                  className="text-[11px] uppercase tracking-wider text-rajvi-textMuted hover:text-red-700 font-medium underline"
                >
                  Clear Inquiry List
                </button>
              </div>

              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="border border-rajvi-borderLight rounded-sm p-4 bg-[#FAF9F6] space-y-3"
                  >
                    <div className="flex items-start gap-3.5">
                      <a
                        href={`/collections/${item.slug}`}
                        onClick={closeDrawer}
                        className="relative w-16 h-16 rounded-sm overflow-hidden border border-rajvi-borderLight bg-white shrink-0"
                      >
                        <Image
                          src={item.imageUrl}
                          alt={item.diamondName}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </a>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            {item.collectionName && (
                              <span className="text-[10px] uppercase tracking-wider text-rajvi-gold font-semibold block">
                                {item.collectionName}
                              </span>
                            )}
                            <a
                              href={`/collections/${item.slug}`}
                              onClick={closeDrawer}
                              className="font-serif text-lg text-rajvi-textDark hover:text-rajvi-gold transition-colors leading-snug"
                            >
                              {item.diamondName}
                            </a>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.diamondName} from inquiry list`}
                            className="p-1.5 text-rajvi-textMuted hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Editable Specifications */}
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      {item.availableSizes.length > 0 && (
                        <div>
                          <label
                            htmlFor={`shortlist-size-${item.id}`}
                            className="block text-[10px] uppercase tracking-wider text-rajvi-textMuted font-medium mb-1"
                          >
                            Size
                          </label>
                          <select
                            id={`shortlist-size-${item.id}`}
                            value={item.selectedSize}
                            onChange={(e) =>
                              updateItem(item.id, { selectedSize: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 bg-white border border-rajvi-borderLight rounded-sm text-xs text-rajvi-textDark focus:outline-none focus:border-rajvi-gold"
                          >
                            <option value="">Any / Custom</option>
                            {item.availableSizes.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor={`shortlist-qty-${item.id}`}
                          className="block text-[10px] uppercase tracking-wider text-rajvi-textMuted font-medium mb-1"
                        >
                          Quantity
                        </label>
                        <input
                          id={`shortlist-qty-${item.id}`}
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(item.id, {
                              quantity: Math.max(1, parseInt(e.target.value, 10) || 1),
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-rajvi-borderLight rounded-sm text-xs text-rajvi-textDark focus:outline-none focus:border-rajvi-gold"
                        />
                      </div>

                      {item.availableColors.length > 0 && (
                        <div>
                          <label
                            htmlFor={`shortlist-color-${item.id}`}
                            className="block text-[10px] uppercase tracking-wider text-rajvi-textMuted font-medium mb-1"
                          >
                            Color
                          </label>
                          <select
                            id={`shortlist-color-${item.id}`}
                            value={item.color}
                            onChange={(e) => updateItem(item.id, { color: e.target.value })}
                            className="w-full px-2.5 py-1.5 bg-white border border-rajvi-borderLight rounded-sm text-xs text-rajvi-textDark focus:outline-none focus:border-rajvi-gold"
                          >
                            <option value="">Any</option>
                            {item.availableColors.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {item.availableClarities.length > 0 && (
                        <div>
                          <label
                            htmlFor={`shortlist-clarity-${item.id}`}
                            className="block text-[10px] uppercase tracking-wider text-rajvi-textMuted font-medium mb-1"
                          >
                            Clarity
                          </label>
                          <select
                            id={`shortlist-clarity-${item.id}`}
                            value={item.clarity}
                            onChange={(e) => updateItem(item.id, { clarity: e.target.value })}
                            className="w-full px-2.5 py-1.5 bg-white border border-rajvi-borderLight rounded-sm text-xs text-rajvi-textDark focus:outline-none focus:border-rajvi-gold"
                          >
                            <option value="">Any</option>
                            {item.availableClarities.map((clr) => (
                              <option key={clr} value={clr}>
                                {clr}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      <div>
                        <label
                          htmlFor={`shortlist-custom-size-${item.id}`}
                          className="block text-[10px] uppercase tracking-wider text-rajvi-textMuted font-medium mb-1"
                        >
                          Custom Size Requirement (Optional)
                        </label>
                        <input
                          id={`shortlist-custom-size-${item.id}`}
                          type="text"
                          value={item.customSize}
                          placeholder="e.g. 5.25 mm x 4.00 mm"
                          onChange={(e) =>
                            updateItem(item.id, { customSize: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-rajvi-borderLight rounded-sm text-xs text-rajvi-textDark focus:outline-none focus:border-rajvi-gold"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`shortlist-req-${item.id}`}
                          className="block text-[10px] uppercase tracking-wider text-rajvi-textMuted font-medium mb-1"
                        >
                          Additional Requirements
                        </label>
                        <textarea
                          id={`shortlist-req-${item.id}`}
                          rows={2}
                          value={item.additionalRequirements}
                          placeholder="Matched pair, parcel calibration notes, etc."
                          onChange={(e) =>
                            updateItem(item.id, {
                              additionalRequirements: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-rajvi-borderLight rounded-sm text-xs text-rajvi-textDark focus:outline-none focus:border-rajvi-gold"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div className="p-5 sm:p-6 border-t border-rajvi-borderLight bg-[#F7F5F0] space-y-3">
            {isLongMessage && (
              <div className="flex items-start gap-2 text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-sm p-2.5">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Your inquiry contains detailed specifications. If your WhatsApp or email app truncates the prefilled text, use <strong>Copy Inquiry</strong> below and paste it directly.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackAnalyticsEvent('bulk_inquiry_click', {
                      channel: 'whatsapp',
                      item_count: items.length,
                    });
                    trackAnalyticsEvent('whatsapp_inquiry_click', {
                      source: 'inquiry_list',
                      item_count: items.length,
                    });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#111111] hover:bg-[#24221E] text-white text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Send Inquiry on WhatsApp</span>
                </a>
              )}

              {emailHref && (
                <a
                  href={emailHref}
                  onClick={() => {
                    trackAnalyticsEvent('bulk_inquiry_click', {
                      channel: 'email',
                      item_count: items.length,
                    });
                    trackAnalyticsEvent('email_inquiry_click', {
                      source: 'inquiry_list',
                      item_count: items.length,
                    });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-rajvi-gold hover:bg-rajvi-goldLight text-[#111111] text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send Inquiry via Email</span>
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-rajvi-borderLight hover:border-rajvi-gold text-rajvi-textDark text-xs uppercase tracking-wider font-medium rounded-sm transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Inquiry Copied to Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-rajvi-gold" />
                  <span>Copy Complete Inquiry</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
