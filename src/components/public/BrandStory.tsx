import React from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { SiteSettings } from '@/lib/types';

interface BrandStoryProps {
  settings?: SiteSettings;
  title?: string;
  subtitle?: string;
  badge?: string;
  intro?: string;
  story?: string;
  quote?: string;
  imageUrl?: string;
  imageAlt?: string;
  pillars?: { title: string; description: string; icon?: string }[];
  buttonLabel?: string;
  buttonHref?: string;
}

export default function BrandStory({
  settings,
  title = 'About Rajvi Diamonds',
  badge = 'Surat Atelier Heritage',
  intro,
  story,
  quote = 'A diamond’s character lies in the harmony of rare geometry and disciplined faceting.',
  imageUrl = '/images/cuts2.jpeg',
  imageAlt = 'Rajvi Diamonds Artisanal Fancy Cut Diamonds',
  pillars,
  buttonLabel = 'Explore Our Heritage',
  buttonHref = '/about',
}: BrandStoryProps) {
  const brandIntro =
    intro ||
    settings?.about_brand_intro ||
    'Rajvi Diamonds is a dedicated manufacturer and supplier of fancy diamond cuts, serving jewellery houses, independent designers, and international trade buyers.';

  const brandStory =
    story ||
    settings?.about_story ||
    'Operating from Surat, Rajvi Diamonds pairs traditional lapidary skill with calibrated dimensional precision to craft distinctive silhouettes across single stones and matched parcels.';

  const defaultPillars = [
    {
      title: 'Distinctive Cuts',
      description: 'Focused on non-traditional fancy and antique silhouettes.',
    },
    {
      title: 'Lapidary Precision',
      description: 'Calibrated facet symmetry and crisp geometry.',
    },
    {
      title: 'Surat Craftsmanship',
      description: 'Generational wheel polishing and visual inspection.',
    },
    {
      title: 'Trade Partnerships',
      description: 'Direct B2B communication for bespoke designer requirements.',
    },
  ];

  const storyPillars = pillars && pillars.length > 0 ? pillars : defaultPillars;

  return (
    <section className="bg-white text-[#111111] py-20 sm:py-24 border-t border-rajvi-borderLight">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Visual Column */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden border border-rajvi-borderLight bg-[#F7F5F0] p-2.5">
              <div className="relative w-full h-full overflow-hidden">
                <Image
                  src={imageUrl}
                  alt={imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/60 via-transparent to-transparent" />

                {quote && (
                  <div className="absolute bottom-5 left-5 right-5 p-4 bg-white/95 backdrop-blur-sm border border-rajvi-borderLight">
                    <p className="font-serif text-xs sm:text-sm text-[#111111] italic leading-relaxed">
                      &ldquo;{quote}&rdquo;
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Text Column */}
          <div className="lg:col-span-7 space-y-6">
            <span className="text-[11px] uppercase tracking-[0.25em] text-rajvi-goldMuted font-semibold block">
              {badge}
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#111111] font-normal tracking-tight leading-tight">
              {title}
            </h2>

            <div className="space-y-4 text-[#777777] text-sm sm:text-base leading-relaxed">
              <p>{brandIntro}</p>
              <p>{brandStory}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-rajvi-lightGrey">
              {storyPillars.map((p, idx) => (
                <div key={idx} className="space-y-1">
                  <h3 className="text-xs uppercase tracking-wider font-semibold text-[#111111]">
                    {p.title}
                  </h3>
                  <p className="text-xs text-[#777777] leading-relaxed">{p.description}</p>
                </div>
              ))}
            </div>

            {buttonLabel && (
              <div className="pt-3">
                <a
                  href={buttonHref}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-rajvi-goldMuted hover:text-[#111111] font-semibold group transition-colors"
                >
                  <span>{buttonLabel}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
