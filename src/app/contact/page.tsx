import { serializeJsonLd } from '@/lib/utils';
import React from 'react';
import type { Metadata } from 'next';
import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';
import CustomCuttingSection from '@/components/public/CustomCuttingSection';
import ContactForm from '@/components/public/ContactForm';
import WhatsAppButton from '@/components/public/WhatsAppButton';
import {
  getSiteSettings,
  getPageCms,
  getHeaderSettings,
  getFooterSettings,
  getWebsiteNavigation,
  getSeoSettings,
} from '@/lib/db';
import { Mail, Phone, MapPin, Instagram, Facebook, MessageCircle, Clock } from 'lucide-react';
import { buildMailtoUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoSettings();
  const pageSeo = seo.page_seo?.['/contact'] || {};
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.rajvidiamonds.com';

  return {
    title: pageSeo.title || 'Contact Rajvi Diamonds | Trade & Direct Inquiries',
    description:
      pageSeo.description ||
      'Contact Rajvi Diamonds via WhatsApp or Email for fancy cut diamond wholesale orders, bespoke jewellery manufacturing parcels, and calibrated diamond availability.',
    alternates: {
      canonical: `${siteUrl}/contact`,
    },
    openGraph: {
      title: pageSeo.title || 'Contact Rajvi Diamonds | Trade & Direct Inquiries',
      description: pageSeo.description,
      url: `${siteUrl}/contact`,
      images: pageSeo.og_image ? [pageSeo.og_image] : [],
    },
  };
}

export default async function ContactPage() {
  const [
    settings,
    contactCms,
    headerSettings,
    navLinks,
    footerSettings,
    footerColNav,
    footerNav,
  ] = await Promise.all([
    getSiteSettings(),
    getPageCms('contact'),
    getHeaderSettings(),
    getWebsiteNavigation('header'),
    getFooterSettings(),
    getWebsiteNavigation('footer_collections'),
    getWebsiteNavigation('footer_navigation'),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.rajvidiamonds.com';
  const contactEmail = settings.contact_email || 'rajvidiamonds@gmail.com';
  const cleanWhatsAppNumber = (settings.whatsapp_number || '').replace(/[^0-9]/g, '');
  const instagramHref = settings.instagram_url?.trim() || 'https://www.instagram.com/rajvidiamonds';
  const facebookHref = settings.facebook_url?.trim() || 'https://www.facebook.com/rajvidiamonds/';
  const emailHref = buildMailtoUrl(
    contactEmail,
    'Diamond Inquiry - Rajvi Diamonds',
    'Hello Rajvi Diamonds,\n\nI would like to inquire about your fancy-cut diamond collections. Please share availability and trade details.\n\nThank you.'
  );

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Contact', item: `${siteUrl}/contact` },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#111111] flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      <Header
        whatsappNumber={settings.whatsapp_number}
        brandName={settings.brand_name}
        logoUrl={headerSettings.logo_url}
        navLinks={navLinks}
        showCta={headerSettings.show_cta}
        ctaLabel={headerSettings.cta_label}
        ctaHref={headerSettings.cta_href}
        showWhatsApp={headerSettings.show_whatsapp}
        instagramUrl={settings.instagram_url}
        facebookUrl={settings.facebook_url}
      />

      {/* Editorial Page Header */}
      <section className="bg-white border-b border-rajvi-borderLight py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-[11px] uppercase tracking-[0.25em] text-rajvi-goldMuted font-semibold block mb-3">
            {contactCms.hero_badge || 'Direct Trade Communications'}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-[#111111] mb-4">
            {contactCms.hero_title || 'Connect with Rajvi Diamonds'}
          </h1>
          <p className="text-[#777777] text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {contactCms.hero_subtitle ||
              'Connect directly via WhatsApp or Email to discuss fancy-cut diamond availability, calibrated millimeter parcels, or bespoke cutting specifications.'}
          </p>
        </div>
      </section>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full space-y-12">
        {/* Top Row: Two Primary Inquiry Channels + Verified Business Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Primary Channels Card */}
          <div className="lg:col-span-6 bg-[#111111] text-white p-8 sm:p-10 border border-[#2A2722] flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="text-[11px] uppercase tracking-[0.22em] text-rajvi-gold font-semibold block">
                Primary Inquiry Channels
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white">
                WhatsApp &amp; Email Sales Desk
              </h2>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                For trade inquiries, calibrated parcel availability, and quotation requests, reach our Surat team directly on WhatsApp or Email.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <WhatsAppButton
                phoneNumber={settings.whatsapp_number}
                variant="outline"
                label="WhatsApp Inquiry"
                source="contact_page"
                className="w-full border-rajvi-gold text-white hover:bg-rajvi-gold hover:text-[#111111]"
              />

              <a
                href={emailHref}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-rajvi-gold hover:bg-rajvi-goldLight text-[#111111] text-xs uppercase tracking-widest font-semibold transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Email Inquiry</span>
              </a>
            </div>

            <div className="pt-4 border-t border-[#2A2722] flex items-center gap-2.5 text-xs text-white/70">
              <Clock className="w-4 h-4 text-rajvi-gold shrink-0" />
              <span>Typical business response within 24 business hours.</span>
            </div>
          </div>

          {/* Verified Business Details Card */}
          <div className="lg:col-span-6 bg-white border border-rajvi-borderLight p-8 sm:p-10 space-y-6">
            <h2 className="font-serif text-2xl text-[#111111] font-normal pb-3 border-b border-rajvi-lightGrey">
              {contactCms.direct_channels_title || 'Verified Business Information'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-wider text-[#777777] font-semibold">
                    Email
                  </span>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-[#111111] hover:text-rajvi-gold font-medium break-all"
                  >
                    {contactEmail}
                  </a>
                </div>
              </div>

              {settings.whatsapp_number && (
                <div className="flex items-start gap-3">
                  <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#777777] font-semibold">
                      WhatsApp
                    </span>
                    <a
                      href={`https://wa.me/${cleanWhatsAppNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#111111] hover:text-rajvi-gold font-medium"
                    >
                      {settings.whatsapp_number}
                    </a>
                  </div>
                </div>
              )}

              {settings.phone_number && (
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#777777] font-semibold">
                      Telephone
                    </span>
                    <a
                      href={`tel:${settings.phone_number.replace(/\s+/g, '')}`}
                      className="text-[#111111] hover:text-rajvi-gold font-medium"
                    >
                      {settings.phone_number}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Instagram className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#777777] font-semibold">
                    Instagram
                  </span>
                  <a
                    href={instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#111111] hover:text-rajvi-gold font-medium"
                  >
                    @rajvidiamonds
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Facebook className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#777777] font-semibold">
                    Facebook
                  </span>
                  <a
                    href={facebookHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#111111] hover:text-rajvi-gold font-medium"
                  >
                    @rajvidiamonds
                  </a>
                </div>
              </div>

              {settings.business_address && (
                <div className="flex items-start gap-3 sm:col-span-2 pt-2 border-t border-rajvi-lightGrey">
                  <MapPin className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#777777] font-semibold mb-0.5">
                      Manufacturing Atelier Address
                    </span>
                    <p className="text-[#111111] leading-relaxed">
                      {settings.business_address}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <section id="inquiry-form" aria-labelledby="contact-form-heading" className="max-w-3xl mx-auto scroll-mt-24 space-y-4">
          <h2 id="contact-form-heading" className="font-serif text-3xl text-rajvi-textDark">
            Send a trade inquiry
          </h2>
          <ContactForm whatsappNumber={settings.whatsapp_number} />
        </section>

        <CustomCuttingSection
          whatsappNumber={settings.whatsapp_number}
          contactEmail={contactEmail}
          compact
        />
      </main>

      <Footer
        settings={settings}
        footerSettings={footerSettings}
        collectionLinks={footerColNav}
        navigationLinks={footerNav}
      />
    </div>
  );
}
