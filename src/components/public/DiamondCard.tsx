'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, MessageCircle, BookmarkPlus, Check } from 'lucide-react';
import { Diamond } from '@/lib/types';
import { formatSizeMm, generateWhatsAppUrl } from '@/lib/utils';
import DiamondVideoModalButton from './DiamondVideoModalButton';
import { useInquiryShortlist } from './InquiryShortlistProvider';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface DiamondCardProps {
  diamond: Diamond;
  whatsappNumber?: string;
  siteUrl?: string;
  theme?: 'dark' | 'light';
}

export default function DiamondCard({
  diamond,
  whatsappNumber = '',
  siteUrl = 'https://www.rajvidiamonds.com',
  theme = 'light',
}: DiamondCardProps) {
  const { addItem } = useInquiryShortlist();
  const [justAdded, setJustAdded] = useState(false);

  const primaryImage =
    diamond.images.find((img) => img.is_primary) ||
    diamond.images[0] || {
      image_url:
        'https://res.cloudinary.com/b2fsbbzr/image/upload/v1794978442/rose-octagone-cut.png',
      alt_text: diamond.name,
    };

  const secondaryImage =
    diamond.images.length > 1
      ? diamond.images.find((img) => img.id !== primaryImage.id) || diamond.images[1]
      : null;

  const availableSizes = (diamond.sizes || []).filter((s) => s.is_available);
  let sizeRangeText = 'Custom Sizing';
  if (availableSizes.length === 1) {
    sizeRangeText = `${formatSizeMm(availableSizes[0].size_mm)}`;
  } else if (availableSizes.length > 1) {
    const sorted = [...availableSizes].sort((a, b) => a.size_mm - b.size_mm);
    sizeRangeText = `${formatSizeMm(sorted[0].size_mm)} – ${formatSizeMm(
      sorted[sorted.length - 1].size_mm
    )}`;
  }

  const colors =
    diamond.available_colors && diamond.available_colors.length > 0
      ? diamond.available_colors
      : diamond.color
      ? [diamond.color]
      : [];

  const clarities =
    diamond.available_clarities && diamond.available_clarities.length > 0
      ? diamond.available_clarities
      : diamond.clarity
      ? [diamond.clarity]
      : [];

  const showcaseVideos =
    diamond.video_urls && diamond.video_urls.length > 0
      ? diamond.video_urls
      : diamond.video_url
      ? [{ id: 'vid-1', url: diamond.video_url, title: 'Showcase Video', display_order: 1 }]
      : [];

  const productUrl = `${siteUrl}/collections/${diamond.slug}`;
  const whatsappUrl = whatsappNumber
    ? generateWhatsAppUrl({
        phoneNumber: whatsappNumber,
        diamondName: diamond.name,
        collectionName: diamond.category?.name,
        pageUrl: productUrl,
      })
    : `/collections/${diamond.slug}`;

  const handleQuickAdd = () => {
    const formattedSizes = availableSizes
      .sort((a, b) => a.size_mm - b.size_mm)
      .map((s) => formatSizeMm(s.size_mm));

    addItem({
      diamondId: diamond.id,
      slug: diamond.slug,
      diamondName: diamond.name,
      collectionName: diamond.category?.name || '',
      imageUrl: primaryImage.image_url,
      productUrl,
      availableSizes: formattedSizes,
      availableColors: colors,
      availableClarities: clarities,
      selectedSize: formattedSizes.length === 1 ? formattedSizes[0] : '',
      customSize: '',
      color: colors.length === 1 ? colors[0] : '',
      clarity: clarities.length === 1 ? clarities[0] : '',
      quantity: 1,
      additionalRequirements: '',
    });

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const isDark = theme === 'dark';

  return (
    <article
      className={`group relative flex flex-col border transition-colors duration-200 ${
        isDark
          ? 'bg-rajvi-cardDark border-[#2A2722] hover:border-rajvi-gold/60'
          : 'bg-white border-rajvi-borderLight hover:border-rajvi-gold'
      }`}
    >
      {/* Clean Square Diamond Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#F7F5F0]">
        <a
          href={`/collections/${diamond.slug}`}
          className="relative w-full h-full block"
          aria-label={`View ${diamond.name} details`}
        >
          <Image
            src={primaryImage.image_url}
            alt={primaryImage.alt_text || `${diamond.name} fancy cut diamond`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover object-center transition-all duration-700 ${
              secondaryImage
                ? 'group-hover:opacity-0 group-hover:scale-[1.04]'
                : 'group-hover:scale-[1.04]'
            }`}
          />

          {secondaryImage && (
            <Image
              src={secondaryImage.image_url}
              alt={secondaryImage.alt_text || `${diamond.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-center absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-700 group-hover:scale-[1.04]"
            />
          )}
        </a>

        {/* Video / 360 Indicators ONLY when media is available */}
        {(diamond.spin_360_url || showcaseVideos.length > 0) && (
          <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap items-center gap-1.5">
            {diamond.spin_360_url && (
              <DiamondVideoModalButton
                mediaUrl={diamond.spin_360_url}
                diamondName={diamond.name}
                diamondSlug={diamond.slug}
                mode="spin360"
              />
            )}
            {showcaseVideos.length > 0 && (
              <DiamondVideoModalButton
                videos={showcaseVideos}
                diamondName={diamond.name}
                diamondSlug={diamond.slug}
                mode="video"
              />
            )}
          </div>
        )}

        {/* Quick Shortlist Add Button */}
        <button
          type="button"
          onClick={handleQuickAdd}
          aria-label={`Add ${diamond.name} to Inquiry List`}
          title="Add to Inquiry"
          className={`absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2 py-1 text-[10px] uppercase tracking-wider font-semibold border transition-colors ${
            justAdded
              ? 'bg-[#111111] text-rajvi-goldLight border-[#111111]'
              : 'bg-white/95 text-[#111111] border-rajvi-borderLight hover:border-rajvi-gold hover:text-rajvi-goldMuted'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3 h-3" />
              <span className="hidden sm:inline">Added</span>
            </>
          ) : (
            <>
              <BookmarkPlus className="w-3 h-3 text-rajvi-gold" />
              <span className="hidden sm:inline">Add to Inquiry</span>
            </>
          )}
        </button>
      </div>

      {/* Card Content */}
      <div className="p-3.5 sm:p-5 flex flex-col flex-grow justify-between gap-4">
        <div className="space-y-2">
          {diamond.category?.name && (
            <p className="text-[10px] uppercase tracking-[0.2em] text-rajvi-goldMuted font-semibold truncate">
              {diamond.category.name}
            </p>
          )}

          <h3
            className={`font-serif text-lg sm:text-xl font-normal leading-snug transition-colors ${
              isDark
                ? 'text-white group-hover:text-rajvi-goldLight'
                : 'text-[#111111] group-hover:text-rajvi-goldMuted'
            }`}
          >
            <a href={`/collections/${diamond.slug}`}>{diamond.name}</a>
          </h3>

          {diamond.short_description && (
            <p
              className={`text-xs line-clamp-2 leading-relaxed ${
                isDark ? 'text-white/70' : 'text-[#777777]'
              }`}
            >
              {diamond.short_description}
            </p>
          )}
        </div>

        {/* Actual Product Specifications */}
        <div className="space-y-3 pt-3 border-t border-rajvi-lightGrey mt-auto">
          <dl className="space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#777777]">Sizes</dt>
              <dd
                className={`font-medium text-right truncate ${
                  isDark ? 'text-white/90' : 'text-[#111111]'
                }`}
              >
                {sizeRangeText}
              </dd>
            </div>

            {colors.length > 0 && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#777777]">Color</dt>
                <dd
                  className={`font-medium text-right truncate ${
                    isDark ? 'text-white/90' : 'text-[#111111]'
                  }`}
                >
                  {colors.join(', ')}
                </dd>
              </div>
            )}

            {clarities.length > 0 && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#777777]">Clarity</dt>
                <dd
                  className={`font-medium text-right truncate ${
                    isDark ? 'text-white/90' : 'text-[#111111]'
                  }`}
                >
                  {clarities.join(', ')}
                </dd>
              </div>
            )}
          </dl>

          {/* Actions: View Details & WhatsApp Inquiry */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <a
              href={`/collections/${diamond.slug}`}
              className={`inline-flex items-center justify-center gap-1 text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold py-2.5 px-2.5 border transition-colors text-center ${
                isDark
                  ? 'border-[#2A2722] text-white/90 hover:border-rajvi-gold bg-[#161513]'
                  : 'border-rajvi-borderLight text-[#111111] hover:border-rajvi-gold bg-[#F7F5F0]'
              }`}
            >
              <span>View Details</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </a>

            <a
              href={whatsappUrl}
              target={whatsappNumber ? '_blank' : undefined}
              rel={whatsappNumber ? 'noopener noreferrer' : undefined}
              onClick={() => {
                if (whatsappNumber) {
                  trackAnalyticsEvent('whatsapp_inquiry_click', {
                    source: 'catalogue_card',
                    diamond_name: diamond.name,
                    collection: diamond.category?.name,
                  });
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold py-2.5 px-2.5 bg-[#111111] hover:bg-rajvi-gold text-white hover:text-[#111111] transition-colors text-center"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
              <span className="truncate">WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
