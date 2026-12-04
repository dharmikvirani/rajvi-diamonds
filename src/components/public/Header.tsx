'use client';

import React, { useState, useEffect, useId, useRef } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  Instagram,
  Facebook,
  BookmarkCheck,
} from 'lucide-react';
import WhatsAppButton from './WhatsAppButton';
import { useInquiryShortlist } from './InquiryShortlistProvider';

interface HeaderProps {
  whatsappNumber?: string;
  brandName?: string;
  theme?: 'light' | 'dark';
  logoUrl?: string;
  navLinks?: { label: string; href: string }[];
  showCta?: boolean;
  ctaLabel?: string;
  ctaHref?: string;
  showWhatsApp?: boolean;
  instagramUrl?: string;
  facebookUrl?: string;
}

export default function Header({
  whatsappNumber = '',
  brandName = 'Rajvi Diamonds',
  theme = 'light',
  logoUrl,
  navLinks: customNavLinks,
  showCta = true,
  ctaLabel = 'Diamond Inquiry',
  ctaHref = '/contact',
  showWhatsApp = true,
  instagramUrl = 'https://www.instagram.com/rajvidiamonds',
  facebookUrl = 'https://www.facebook.com/rajvidiamonds/',
}: HeaderProps) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuId = useId();
  const mobileMenuButton = useRef<HTMLButtonElement>(null);
  const { totalItemsCount, openDrawer } = useInquiryShortlist();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog:modal')) {
        setMobileMenuOpen(false);
        mobileMenuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const defaultNavLinks = [
    { label: 'Home', href: '/' },
    { label: 'Collections', href: '/collections' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact Us', href: '/contact' },
  ];

  const navLinks = customNavLinks && customNavLinks.length > 0 ? customNavLinks : defaultNavLinks;
  const isDark = theme === 'dark';

  const lightThemeLogo = '/rajvi-diamonds-logo-display.png';
  const darkThemeLogo = '/rajvi-diamonds-logo-light.png';
  const displayLogo = isDark
    ? logoUrl && !logoUrl.includes('logo-display')
      ? logoUrl
      : darkThemeLogo
    : logoUrl && !logoUrl.includes('logo-light')
    ? logoUrl
    : lightThemeLogo;

  const cleanInstagramUrl = instagramUrl?.trim() || 'https://www.instagram.com/rajvidiamonds';
  const cleanFacebookUrl = facebookUrl?.trim() || 'https://www.facebook.com/rajvidiamonds/';
  const normalizedCtaLabel = ctaLabel?.replace(/enquiry/gi, 'Inquiry') || 'Diamond Inquiry';

  const socialIconClass = `inline-flex items-center justify-center w-8 h-8 rounded-full border transition-all duration-200 hover:scale-105 ${
    isDark
      ? 'border-[#2A2722] text-white/80 hover:border-rajvi-gold hover:text-rajvi-gold bg-white/5'
      : 'border-rajvi-borderLight text-rajvi-textDark hover:border-rajvi-gold hover:text-rajvi-gold bg-[#F7F5F0]'
  }`;

  return (
    <header
      className={`sticky top-0 z-50 shrink-0 w-full transition-colors duration-300 ${
        isDark
          ? isScrolled
            ? 'bg-[#111111]/95 backdrop-blur-md border-b border-[#2A2722] py-3 shadow-luxuryDark'
            : 'bg-[#111111]/90 backdrop-blur-sm border-b border-[#2A2722]/60 py-3'
          : isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-rajvi-borderLight py-3 shadow-luxury'
          : 'bg-white/95 backdrop-blur-sm border-b border-rajvi-borderLight/80 py-3'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6 xl:px-8 flex items-center justify-between gap-2 xl:gap-5">
        {/* Left: Brand Logo + Social Icons (between Logo and Home) */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          <a href="/" className="flex items-center group shrink-0" aria-label={brandName}>
            <div className="relative h-[48px] sm:h-[54px] lg:h-[58px] w-[115px] sm:w-[130px] lg:w-[135px] xl:w-[160px] flex items-center justify-start transition-transform duration-300 group-hover:scale-[1.02]">
              <Image
                src={displayLogo}
                alt={brandName}
                width={1089}
                height={840}
                priority
                className="object-contain object-left h-full w-auto"
              />
            </div>
          </a>

          {/* Desktop Social Icons positioned between Logo and Home */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 pl-2.5 xl:pl-3 border-l border-rajvi-borderLight/80">
            <a
              href={cleanInstagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Rajvi Diamonds on Instagram"
              title="Instagram"
              className={socialIconClass}
            >
              <Instagram className="w-3.5 h-3.5" />
            </a>
            <a
              href={cleanFacebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Rajvi Diamonds on Facebook"
              title="Facebook"
              className={socialIconClass}
            >
              <Facebook className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Desktop Navigation (1024px+ fits cleanly without overflow) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center space-x-4 xl:space-x-8"
        >
          {navLinks.map((link) => {
            const isActive =
              link.href === '/' ? pathname === '/' : pathname?.startsWith(link.href);
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`text-[11px] uppercase tracking-[0.16em] xl:tracking-[0.2em] font-medium transition-colors duration-200 relative py-1.5 whitespace-nowrap ${
                  isActive
                    ? 'text-rajvi-gold font-semibold'
                    : isDark
                    ? 'text-white/80 hover:text-rajvi-gold'
                    : 'text-rajvi-textDark hover:text-rajvi-gold'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-rajvi-gold rounded-full" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open My Inquiry List (${totalItemsCount} items)`}
            className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 border rounded-sm text-[11px] uppercase tracking-wider font-medium transition-colors whitespace-nowrap ${
              isDark
                ? 'border-[#2A2722] text-white/90 hover:border-rajvi-gold hover:text-rajvi-gold bg-white/5'
                : 'border-rajvi-borderLight text-rajvi-textDark hover:border-rajvi-gold hover:text-rajvi-gold bg-[#F7F5F0]'
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-rajvi-gold" />
            <span>My Inquiry</span>
            {totalItemsCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-rajvi-gold text-[#111111] text-[10px] font-bold">
                {totalItemsCount}
              </span>
            )}
          </button>

          {showCta && (
            <a
              href={ctaHref}
              className="inline-flex items-center gap-1.5 px-3 xl:px-4 py-2 bg-rajvi-gold hover:bg-rajvi-goldLight text-[#111111] font-semibold text-[11px] uppercase tracking-wider rounded-sm transition-colors shadow-sm whitespace-nowrap"
            >
              <span>{normalizedCtaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          )}

          {showWhatsApp && (
            <WhatsAppButton
              phoneNumber={whatsappNumber}
              variant="header"
              label="WhatsApp"
              source="header"
              className="whitespace-nowrap px-2.5 xl:px-3"
            />
          )}
        </div>

        {/* Mobile & Tablet Controls (< 1024px) */}
        <div className="lg:hidden flex items-center gap-2 shrink-0">
          <a
            href={cleanInstagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Rajvi Diamonds on Instagram"
            title="Instagram"
            className={socialIconClass}
          >
            <Instagram className="w-3.5 h-3.5" />
          </a>
          <a
            href={cleanFacebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Rajvi Diamonds on Facebook"
            title="Facebook"
            className={socialIconClass}
          >
            <Facebook className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open My Inquiry List (${totalItemsCount} items)`}
            className={`relative inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors ${
              isDark
                ? 'border-[#2A2722] text-white/90 hover:border-rajvi-gold'
                : 'border-rajvi-borderLight text-rajvi-textDark hover:border-rajvi-gold bg-[#F7F5F0]'
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-rajvi-gold" />
            {totalItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full bg-rajvi-gold text-[#111111] text-[9px] font-bold">
                {totalItemsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            ref={mobileMenuButton}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuId}
            className={`p-2 transition-colors ${
              isDark
                ? 'text-white/90 hover:text-rajvi-gold'
                : 'text-rajvi-textDark hover:text-rajvi-gold'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6 text-rajvi-gold" />
            )}
          </button>
        </div>
      </div>

      {/* Smooth Mobile & Tablet Drawer */}
      <div
        id={mobileMenuId}
        aria-hidden={!mobileMenuOpen}
        className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? 'max-h-[540px] opacity-100' : 'invisible max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <div
          className={`px-6 py-6 space-y-5 border-t ${
            isDark
              ? 'bg-[#12110F] border-[#2A2722] text-white'
              : 'bg-white border-rajvi-borderLight text-rajvi-textDark'
          }`}
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-3">
            {navLinks.map((link) => {
              const isActive =
                link.href === '/' ? pathname === '/' : pathname?.startsWith(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-xs uppercase tracking-widest py-2.5 border-b flex items-center justify-between ${
                    isDark ? 'border-[#2A2722]/80' : 'border-rajvi-borderLight/60'
                  } ${
                    isActive
                      ? 'text-rajvi-gold font-semibold'
                      : isDark
                      ? 'text-white/80 hover:text-rajvi-gold'
                      : 'text-rajvi-textDark hover:text-rajvi-gold'
                  }`}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-4 h-4 opacity-60 text-rajvi-gold" />
                </a>
              );
            })}
          </nav>

          <div className="pt-2 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openDrawer();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 border border-rajvi-borderLight bg-[#F7F5F0] text-rajvi-textDark font-semibold text-xs uppercase tracking-widest rounded-sm hover:border-rajvi-gold transition-colors"
            >
              <BookmarkCheck className="w-4 h-4 text-rajvi-gold" />
              <span>My Inquiry ({totalItemsCount})</span>
            </button>

            {showCta && (
              <a
                href={ctaHref}
                className="w-full text-center py-3 bg-rajvi-gold text-[#111111] font-semibold text-xs uppercase tracking-widest rounded-sm hover:bg-rajvi-goldLight transition-colors"
              >
                {normalizedCtaLabel}
              </a>
            )}
            {showWhatsApp && (
              <WhatsAppButton
                phoneNumber={whatsappNumber}
                variant="outline"
                label="WhatsApp Inquiry"
                source="mobile_drawer"
                className={`w-full text-center ${
                  isDark ? 'border-rajvi-gold/60 text-rajvi-gold hover:bg-rajvi-gold/10' : ''
                }`}
              />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
