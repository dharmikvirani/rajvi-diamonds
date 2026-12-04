import React from 'react';
import Image from 'next/image';
import { Mail, Phone, MapPin, Instagram, Facebook, MessageCircle } from 'lucide-react';
import { SiteSettings } from '@/lib/types';

interface FooterProps {
  settings: SiteSettings;
  theme?: 'light' | 'dark';
  footerSettings?: {
    logo_url?: string;
    brand_description?: string;
    disclaimer?: string;
    copyright_text?: string;
    show_socials?: boolean;
    footer_badge?: string;
  };
  collectionLinks?: { label: string; href: string }[];
  navigationLinks?: { label: string; href: string }[];
}

export default function Footer({
  settings,
  theme = 'light',
  footerSettings,
  collectionLinks: customColLinks,
  navigationLinks: customNavLinks,
}: FooterProps) {
  const currentYear = new Date().getFullYear();
  const cleanWhatsAppNumber = (settings.whatsapp_number || '').replace(/[^0-9]/g, '');
  const isDark = theme === 'dark';

  const lightThemeLogo = '/rajvi-diamonds-logo-display.png';
  const darkThemeLogo = '/rajvi-diamonds-logo-light.png';
  const displayLogo = isDark
    ? footerSettings?.logo_url && !footerSettings.logo_url.includes('logo-display')
      ? footerSettings.logo_url
      : darkThemeLogo
    : footerSettings?.logo_url && !footerSettings.logo_url.includes('logo-light')
    ? footerSettings.logo_url
    : lightThemeLogo;

  const defaultColLinks = [
    { label: 'Rose Octagone Cut', href: '/collections/rose-octagone' },
    { label: 'Geometric Fancy Cuts', href: '/collections?category=geometric-fancy-cuts' },
    { label: 'Botanical & Organic Cuts', href: '/collections?category=botanical-organic-cuts' },
    { label: 'Antique & Heritage Cuts', href: '/collections?category=antique-heritage-cuts' },
  ];

  const defaultNavLinks = [
    { label: 'Home', href: '/' },
    { label: 'Diamond Catalogue', href: '/collections' },
    { label: 'About Rajvi Diamonds', href: '/about' },
    { label: 'Trade Inquiries', href: '/contact' },
    { label: 'Privacy Policy', href: '/privacy' },
  ];

  const colLinks =
    customColLinks && customColLinks.length > 0
      ? customColLinks.map((item) => ({
          ...item,
          label: item.label.replace('Botanical & Floral Cuts', 'Botanical & Organic Cuts'),
        }))
      : defaultColLinks;
  const navLinks =
    customNavLinks && customNavLinks.length > 0
      ? customNavLinks.map((item) => ({
          ...item,
          label: item.label.replace(/enquiry/gi, 'Inquiry'),
        }))
      : defaultNavLinks;

  const disclaimer =
    footerSettings?.disclaimer ||
    'All diamond specifications, weights, and grades subject to final confirmation. Wholesale B2B supply and bespoke parcel cuts.';
  const cleanCopyright = (footerSettings?.copyright_text || 'Rajvi Diamonds. All rights reserved.').replace(
    /^©\s*\d{4}\s*/i,
    ''
  );
  const instagramHref = settings.instagram_url?.trim() || 'https://www.instagram.com/rajvidiamonds';
  const facebookHref = settings.facebook_url?.trim() || 'https://www.facebook.com/rajvidiamonds/';

  return (
    <footer
      className={`border-t pt-12 pb-8 transition-colors duration-300 ${
        isDark
          ? 'bg-[#111111] border-[#2A2722] text-white/75'
          : 'bg-[#F7F5F0] border-rajvi-borderLight text-[#777777]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 pb-8">
          {/* Brand Column */}
          <div className="space-y-3">
            <a href="/" className="inline-block group" aria-label={settings.brand_name}>
              <div className="relative h-[54px] w-[155px] flex items-center justify-start">
                <Image
                  src={displayLogo}
                  alt={settings.brand_name}
                  width={1089}
                  height={840}
                  className="object-contain object-left h-full w-auto"
                />
              </div>
            </a>
            <p className="text-xs leading-relaxed text-[#777777]">
              {footerSettings?.brand_description || settings.footer_text}
            </p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-rajvi-goldMuted font-semibold">
              {footerSettings?.footer_badge || 'Fancy Diamond Manufacturer • Surat'}
            </p>
          </div>

          {/* Collections Column */}
          <div>
            <h3
              className={`font-serif text-lg font-normal mb-4 tracking-wide ${
                isDark ? 'text-white' : 'text-[#111111]'
              }`}
            >
              Signature Collections
            </h3>
            <ul className="space-y-2.5 text-xs">
              {colLinks.map((link, idx) => (
                <li key={idx}>
                  <a
                    href={link.href}
                    className="hover:text-rajvi-gold transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation Column */}
          <div>
            <h3
              className={`font-serif text-lg font-normal mb-4 tracking-wide ${
                isDark ? 'text-white' : 'text-[#111111]'
              }`}
            >
              Navigation
            </h3>
            <ul className="space-y-2.5 text-xs">
              {navLinks.map((link, idx) => (
                <li key={idx}>
                  <a
                    href={link.href}
                    className="hover:text-rajvi-gold transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3
              className={`font-serif text-lg font-normal mb-4 tracking-wide ${
                isDark ? 'text-white' : 'text-[#111111]'
              }`}
            >
              Direct Inquiries
            </h3>
            <div className="space-y-2.5 text-xs">
              {settings.contact_email && (
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="flex items-start gap-2.5 hover:text-rajvi-gold transition-colors"
                >
                  <Mail className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
                  <span className={isDark ? 'text-white/90' : 'text-[#111111]'}>
                    {settings.contact_email}
                  </span>
                </a>
              )}
              {settings.phone_number && (
                <a
                  href={`tel:${settings.phone_number.replace(/\s+/g, '')}`}
                  className="flex items-start gap-2.5 hover:text-rajvi-gold transition-colors"
                >
                  <Phone className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
                  <span className={isDark ? 'text-white/90' : 'text-[#111111]'}>
                    {settings.phone_number}
                  </span>
                </a>
              )}
              {settings.whatsapp_number && (
                <a
                  href={`https://wa.me/${cleanWhatsAppNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 hover:text-rajvi-gold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" />
                  <span className={`${isDark ? 'text-white/90' : 'text-[#111111]'} font-medium`}>
                    WhatsApp: {settings.whatsapp_number}
                  </span>
                </a>
              )}
              {footerSettings?.show_socials !== false && (
                <>
                  <a
                    href={instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2.5 hover:text-rajvi-gold transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
                    <span className={isDark ? 'text-white/90' : 'text-[#111111]'}>
                      Instagram @rajvidiamonds
                    </span>
                  </a>
                  <a
                    href={facebookHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2.5 hover:text-rajvi-gold transition-colors"
                  >
                    <Facebook className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
                    <span className={isDark ? 'text-white/90' : 'text-[#111111]'}>
                      Facebook @rajvidiamonds
                    </span>
                  </a>
                </>
              )}
              {settings.business_address && (
                <div className="flex items-start gap-2.5 pt-1">
                  <MapPin className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
                  <span className={`leading-relaxed ${isDark ? 'text-white/60' : 'text-[#777777]'}`}>
                    {settings.business_address}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Divider & Legal */}
        <div
          className={`border-t pt-7 flex flex-col sm:flex-row items-center justify-between text-xs gap-4 ${
            isDark ? 'border-[#2A2722] text-white/50' : 'border-rajvi-borderLight text-[#777777]'
          }`}
        >
          <p>© {currentYear} {cleanCopyright}</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2 text-center sm:text-right">
            <a href="/privacy" className="hover:text-rajvi-gold transition-colors">
              Privacy Policy
            </a>
            <span aria-hidden="true" className="text-rajvi-borderLight">|</span>
            <span>{disclaimer}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
