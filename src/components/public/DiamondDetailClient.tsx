'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Diamond, SiteSettings } from '@/lib/types';
import DiamondGallery from './DiamondGallery';
import DiamondSizeSelector from './DiamondSizeSelector';
import DiamondSpecsTable from './DiamondSpecsTable';
import DiamondCard from './DiamondCard';
import ContactForm from './ContactForm';
import {
  MessageCircle,
  Mail,
  ArrowLeft,
  BookmarkPlus,
  BookmarkCheck,
  Share2,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  buildMailtoUrl,
  buildSingleDiamondInquiryMessage,
  formatSizeMm,
  generateWhatsAppUrl,
} from '@/lib/utils';
import { useInquiryShortlist } from './InquiryShortlistProvider';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface DiamondDetailClientProps {
  diamond: Diamond;
  relatedDiamonds: Diamond[];
  settings: SiteSettings;
  siteUrl: string;
  initialMedia?: 'image' | 'spin360' | 'video';
}

export default function DiamondDetailClient({
  diamond,
  relatedDiamonds,
  settings,
  siteUrl,
  initialMedia = 'image',
}: DiamondDetailClientProps) {
  const { addItem, openDrawer } = useInquiryShortlist();

  const availableSizesList = (diamond.sizes || []).filter((s) => s.is_available);
  const defaultSize = availableSizesList.length === 1 ? availableSizesList[0].size_mm : null;
  const [selectedSizeMm, setSelectedSizeMm] = useState<number | null>(defaultSize);
  const [customSize, setCustomSize] = useState('');

  const availableColors =
    diamond.available_colors && diamond.available_colors.length > 0
      ? diamond.available_colors
      : diamond.color
      ? [diamond.color]
      : [];
  const defaultColor = availableColors.length === 1 ? availableColors[0] : '';
  const [selectedColor, setSelectedColor] = useState<string>(defaultColor);

  const availableClarities =
    diamond.available_clarities && diamond.available_clarities.length > 0
      ? diamond.available_clarities
      : diamond.clarity
      ? [diamond.clarity]
      : [];
  const defaultClarity = availableClarities.length === 1 ? availableClarities[0] : '';
  const [selectedClarity, setSelectedClarity] = useState<string>(defaultClarity);

  const [quantity, setQuantity] = useState<string>('1');
  const [additionalRequirements, setAdditionalRequirements] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copiedInquiry, setCopiedInquiry] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [addedToShortlist, setAddedToShortlist] = useState(false);

  const formattedSelectedSize = selectedSizeMm ? formatSizeMm(selectedSizeMm) : null;
  const pageUrl = `${siteUrl}/collections/${diamond.slug}`;

  useEffect(() => {
    trackAnalyticsEvent('product_view', {
      diamond_name: diamond.name,
      collection: diamond.category?.name,
    });
  }, [diamond.name, diamond.category?.name]);

  const validateInputs = (): boolean => {
    const qtyNum = Number(quantity);
    if (!quantity.trim() || !Number.isFinite(qtyNum) || qtyNum < 1 || !Number.isInteger(qtyNum)) {
      setValidationError('Please enter a valid whole-number quantity (minimum 1).');
      return false;
    }
    if (customSize.trim().length > 60) {
      setValidationError('Custom size description should be 60 characters or fewer.');
      return false;
    }
    setValidationError(null);
    return true;
  };

  const inquiryMessage = useMemo(() => {
    const qtyNum = Math.max(1, Math.floor(Number(quantity) || 1));
    return buildSingleDiamondInquiryMessage({
      diamondName: diamond.name,
      collectionName: diamond.category?.name,
      selectedSize: formattedSelectedSize,
      customSize,
      color: selectedColor,
      clarity: selectedClarity,
      quantity: qtyNum,
      additionalRequirements,
      pageUrl,
    });
  }, [
    diamond.name,
    diamond.category?.name,
    formattedSelectedSize,
    customSize,
    selectedColor,
    selectedClarity,
    quantity,
    additionalRequirements,
    pageUrl,
  ]);

  const whatsappUrl = useMemo(() => {
    if (!settings.whatsapp_number) return '';
    return generateWhatsAppUrl({
      phoneNumber: settings.whatsapp_number,
      customMessage: inquiryMessage,
    });
  }, [settings.whatsapp_number, inquiryMessage]);

  const emailSubject = `Diamond Inquiry - ${diamond.name}`;
  const emailUrl = useMemo(() => {
    return buildMailtoUrl(settings.contact_email, emailSubject, inquiryMessage);
  }, [settings.contact_email, emailSubject, inquiryMessage]);

  const handleInquiryLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    channel: 'whatsapp' | 'email',
    source: string
  ) => {
    if (!validateInputs()) {
      e.preventDefault();
      return;
    }
    trackAnalyticsEvent(
      channel === 'whatsapp' ? 'whatsapp_inquiry_click' : 'email_inquiry_click',
      {
        source,
        diamond_name: diamond.name,
        collection: diamond.category?.name,
      }
    );
  };

  const handleCopyInquiry = async () => {
    if (!validateInputs()) return;
    try {
      await navigator.clipboard.writeText(inquiryMessage);
      setCopiedInquiry(true);
      setTimeout(() => setCopiedInquiry(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShareProduct = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: `${diamond.name} | Rajvi Diamonds`,
          text: diamond.short_description,
          url: pageUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(pageUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // Ignore cancelled share
    }
  };

  const handleAddToInquiry = () => {
    if (!validateInputs()) return;
    const primaryImageUrl =
      diamond.images.find((i) => i.is_primary)?.image_url ||
      diamond.images[0]?.image_url ||
      'https://res.cloudinary.com/b2fsbbzr/image/upload/v1794978442/rose-octagone-cut.png';

    const formattedSizes = availableSizesList
      .sort((a, b) => a.size_mm - b.size_mm)
      .map((s) => formatSizeMm(s.size_mm));

    addItem({
      diamondId: diamond.id,
      slug: diamond.slug,
      diamondName: diamond.name,
      collectionName: diamond.category?.name || '',
      imageUrl: primaryImageUrl,
      productUrl: pageUrl,
      availableSizes: formattedSizes,
      availableColors,
      availableClarities,
      selectedSize: formattedSelectedSize || '',
      customSize: customSize.trim(),
      color: selectedColor,
      clarity: selectedClarity,
      quantity: Math.max(1, Math.floor(Number(quantity) || 1)),
      additionalRequirements: additionalRequirements.trim(),
    });

    setAddedToShortlist(true);
    setTimeout(() => setAddedToShortlist(false), 3500);
  };

  const configuredSummaryParts: string[] = [];
  if (formattedSelectedSize) configuredSummaryParts.push(formattedSelectedSize);
  if (customSize.trim()) configuredSummaryParts.push(`Custom: ${customSize.trim()}`);
  if (selectedColor) configuredSummaryParts.push(`Color ${selectedColor}`);
  if (selectedClarity) configuredSummaryParts.push(`Clarity ${selectedClarity}`);
  const dynamicSpecsSummary = configuredSummaryParts.join(' • ');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
      {/* Top Breadcrumb & Share Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <a
          href="/collections"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#777777] hover:text-[#111111] transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4 text-rajvi-gold" />
          <span>Back to Diamond Catalogue</span>
        </a>

        <button
          type="button"
          onClick={handleShareProduct}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase tracking-wider border border-rajvi-borderLight bg-white hover:border-rajvi-gold text-[#111111] rounded-sm transition-colors"
        >
          {copiedShare ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-rajvi-gold" />
              <span>Share Cut</span>
            </>
          )}
        </button>
      </div>

      {/* Main Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 mb-16">
        {/* Left Column: Gallery */}
        <div className="lg:col-span-7">
          <DiamondGallery
            images={diamond.images}
            diamondName={diamond.name}
            spin360Url={diamond.spin_360_url}
            videoUrl={diamond.video_url}
            videos={diamond.video_urls}
            initialMedia={initialMedia}
          />
        </div>

        {/* Right Column: Specifications & Smart Inquiry Builder */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-rajvi-goldMuted font-semibold mb-2">
              {diamond.category?.name && <span>{diamond.category.name}</span>}
              {diamond.category?.name && diamond.shape && (
                <span aria-hidden="true" className="text-rajvi-borderLight">•</span>
              )}
              {diamond.shape && <span className="text-[#777777]">{diamond.shape}</span>}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#111111] tracking-tight mb-3 leading-tight">
              {diamond.name}
            </h1>

            <p className="text-sm text-[#777777] leading-relaxed">
              {diamond.short_description}
            </p>
          </div>

          <div className="space-y-5 pt-5 border-t border-rajvi-borderLight bg-white border p-5 sm:p-6">
            {/* 1. Calibrated Size Selector */}
            <DiamondSizeSelector
              sizes={diamond.sizes}
              selectedSize={selectedSizeMm}
              onSelectSize={setSelectedSizeMm}
            />

            {/* 2. Color Selection */}
            {availableColors.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs uppercase tracking-wider text-[#111111] font-semibold">
                    Color
                  </span>
                  {selectedColor && (
                    <span className="text-xs text-rajvi-goldMuted font-medium">
                      {selectedColor}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((color) => {
                    const isSelected = selectedColor.toLowerCase() === color.toLowerCase();
                    return (
                      <button
                        key={color}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedColor(isSelected ? '' : color)}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-sm transition-colors border ${
                          isSelected
                            ? 'bg-[#111111] text-rajvi-goldLight border-[#111111]'
                            : 'bg-[#F7F5F0] text-[#111111] border-rajvi-borderLight hover:border-rajvi-gold'
                        }`}
                      >
                        {color.length <= 2 ? `Color ${color}` : color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Clarity Selection */}
            {availableClarities.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs uppercase tracking-wider text-[#111111] font-semibold">
                    Clarity
                  </span>
                  {selectedClarity && (
                    <span className="text-xs text-rajvi-goldMuted font-medium">
                      {selectedClarity}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableClarities.map((clarity) => {
                    const isSelected = selectedClarity.toLowerCase() === clarity.toLowerCase();
                    return (
                      <button
                        key={clarity}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedClarity(isSelected ? '' : clarity)}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-sm transition-colors border ${
                          isSelected
                            ? 'bg-[#111111] text-rajvi-goldLight border-[#111111]'
                            : 'bg-[#F7F5F0] text-[#111111] border-rajvi-borderLight hover:border-rajvi-gold'
                        }`}
                      >
                        {clarity}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. Custom Size & Quantity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-rajvi-lightGrey">
              <div>
                <label
                  htmlFor="detail-custom-size"
                  className="block text-[11px] uppercase tracking-wider text-[#111111] font-semibold mb-1.5"
                >
                  Custom Size (Optional)
                </label>
                <input
                  id="detail-custom-size"
                  name="custom_size"
                  type="text"
                  value={customSize}
                  onChange={(e) => setCustomSize(e.target.value)}
                  placeholder="e.g. 5.25 mm"
                  autoComplete="off"
                  className="w-full px-3 py-2 text-xs bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] placeholder:text-[#777777]/70 focus:outline-none focus:border-rajvi-gold"
                />
              </div>

              <div>
                <label
                  htmlFor="detail-quantity"
                  className="block text-[11px] uppercase tracking-wider text-[#111111] font-semibold mb-1.5"
                >
                  Quantity
                </label>
                <input
                  id="detail-quantity"
                  name="quantity"
                  type="number"
                  min={1}
                  step={1}
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(e.target.value);
                    setValidationError(null);
                  }}
                  autoComplete="off"
                  className="w-full px-3 py-2 text-xs bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] focus:outline-none focus:border-rajvi-gold"
                />
              </div>
            </div>

            {/* 5. Optional Additional Requirements */}
            <div>
              <label
                htmlFor="detail-requirements"
                className="block text-[11px] uppercase tracking-wider text-[#111111] font-semibold mb-1.5"
              >
                Additional Requirements (Optional)
              </label>
              <textarea
                id="detail-requirements"
                name="additional_requirements"
                rows={2}
                value={additionalRequirements}
                onChange={(e) => setAdditionalRequirements(e.target.value)}
                placeholder="Matched pair, calibrated parcel tolerance, delivery timeline..."
                className="w-full px-3 py-2 text-xs bg-[#F7F5F0] border border-rajvi-borderLight rounded-sm text-[#111111] placeholder:text-[#777777]/70 focus:outline-none focus:border-rajvi-gold"
              />
            </div>

            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Primary Inquiry Channels: WhatsApp, Email, Add to Inquiry, Copy Fallback */}
            <div className="space-y-2.5 pt-2">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => handleInquiryLinkClick(e, 'whatsapp', 'product_detail')}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-5 bg-[#111111] hover:bg-[#24221E] text-white font-semibold text-xs uppercase tracking-widest rounded-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>WhatsApp Inquiry</span>
                </a>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={emailUrl}
                  onClick={(e) => handleInquiryLinkClick(e, 'email', 'product_detail')}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 bg-rajvi-gold hover:bg-rajvi-goldLight text-[#111111] font-semibold text-xs uppercase tracking-wider rounded-sm transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>Email Inquiry</span>
                </a>

                <button
                  type="button"
                  onClick={handleAddToInquiry}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#F7F5F0] border border-rajvi-borderLight hover:border-rajvi-gold text-[#111111] font-semibold text-xs uppercase tracking-wider rounded-sm transition-colors"
                >
                  {addedToShortlist ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 text-rajvi-gold" />
                      <span>Added to List</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-4 h-4 text-rajvi-gold" />
                      <span>Add to Inquiry</span>
                    </>
                  )}
                </button>
              </div>

              {addedToShortlist && (
                <div className="flex items-center justify-between p-2.5 bg-[#F7F5F0] border border-rajvi-gold/50 text-xs rounded-sm">
                  <span className="text-[#111111]">Added to your Inquiry List.</span>
                  <button
                    type="button"
                    onClick={openDrawer}
                    className="text-rajvi-goldMuted font-semibold underline hover:text-[#111111]"
                  >
                    View My Inquiry
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-[#777777]">
                <a href="#inquiry-form" className="text-[#111111] font-medium underline">
                  Send an inquiry online
                </a>
                <span>
                  Email:{' '}
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="text-[#111111] font-medium hover:text-rajvi-gold underline"
                  >
                    {settings.contact_email}
                  </a>
                </span>

                <button
                  type="button"
                  onClick={handleCopyInquiry}
                  className="inline-flex items-center gap-1 text-[#111111] hover:text-rajvi-gold font-medium"
                >
                  {copiedInquiry ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Inquiry Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-rajvi-gold" />
                      <span>Copy Inquiry</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cut Overview & Detailed Description */}
      <section className="bg-white border border-rajvi-borderLight p-6 sm:p-10 mb-12">
        <h2 className="font-serif text-2xl sm:text-3xl text-[#111111] font-normal mb-5 pb-3 border-b border-rajvi-lightGrey">
          Cut Overview &amp; Facet Architecture
        </h2>
        <div className="text-xs sm:text-sm text-[#777777] leading-relaxed space-y-4 whitespace-pre-line">
          {diamond.description}
        </div>
      </section>

      {/* Specifications Table */}
      <section className="mb-16">
        <DiamondSpecsTable
          specifications={diamond.specifications}
          shape={diamond.shape}
          cutName={diamond.name}
          size={formattedSelectedSize}
          color={selectedColor}
          clarity={selectedClarity}
        />
      </section>

      <section id="inquiry-form" aria-labelledby="cut-inquiry-heading" className="max-w-3xl mx-auto mb-16 scroll-mt-24 space-y-4">
        <h2 id="cut-inquiry-heading" className="font-serif text-3xl text-rajvi-textDark">
          Inquire about {diamond.name}
        </h2>
        <ContactForm
          initialDiamondId={diamond.id}
          initialDiamondName={diamond.name}
          initialSize={[formattedSelectedSize, customSize.trim()].filter(Boolean).join(' / ')}
          initialColor={selectedColor}
          initialClarity={selectedClarity}
          initialQuantity={quantity}
          initialRequirements={additionalRequirements}
          inquiryTypeDefault="Diamond Availability"
          whatsappNumber={settings.whatsapp_number}
        />
      </section>

      {/* Related Diamond Cuts (Only rendered when actual catalogue items exist) */}
      {relatedDiamonds.length > 0 && (
        <section className="pt-14 border-t border-rajvi-borderLight">
          <div className="flex items-center justify-between mb-8 gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-[0.22em] text-rajvi-goldMuted font-semibold block mb-1">
                From Our Catalogue
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#111111] font-normal">
                Related Diamond Cuts
              </h2>
            </div>
            <a
              href="/collections"
              className="text-xs uppercase tracking-wider text-rajvi-goldMuted hover:text-[#111111] font-semibold whitespace-nowrap"
            >
              View All Cuts →
            </a>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6">
            {relatedDiamonds.map((cut) => (
              <DiamondCard
                key={cut.id}
                diamond={cut}
                whatsappNumber={settings.whatsapp_number}
                siteUrl={siteUrl}
                theme="light"
              />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Inquiry Bar (WhatsApp Inquiry + Email Inquiry only, respects safe-area, no overlap) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-rajvi-borderLight px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-luxury">
        <div className="flex items-center justify-between gap-2 mb-2">
          <p className="font-serif text-sm font-medium text-[#111111] truncate">
            {diamond.name}
          </p>
          {dynamicSpecsSummary && (
            <p className="text-[10px] text-rajvi-goldMuted font-medium truncate max-w-[55%] text-right">
              {dynamicSpecsSummary}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => handleInquiryLinkClick(e, 'whatsapp', 'mobile_sticky_bar')}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#111111] text-white text-[11px] uppercase tracking-wider font-semibold rounded-sm"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
              <span>WhatsApp Inquiry</span>
            </a>
          ) : (
            <a
              href="/contact"
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#111111] text-white text-[11px] uppercase tracking-wider font-semibold rounded-sm"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
              <span>WhatsApp Inquiry</span>
            </a>
          )}

          <a
            href={emailUrl}
            onClick={(e) => handleInquiryLinkClick(e, 'email', 'mobile_sticky_bar')}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-rajvi-gold text-[#111111] text-[11px] uppercase tracking-wider font-semibold rounded-sm"
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>Email Inquiry</span>
          </a>
        </div>
      </div>
    </div>
  );
}
