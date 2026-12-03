import React from 'react';
import { Diamond } from '@/lib/types';
import DiamondCard from './DiamondCard';
import { ArrowRight } from 'lucide-react';

interface FeaturedCutsProps {
  diamonds: Diamond[];
  whatsappNumber?: string;
  theme?: 'dark' | 'light';
  title?: string;
  subtitle?: string;
  badge?: string;
  buttonLabel?: string;
  buttonHref?: string;
}

export default function FeaturedCuts({
  diamonds,
  whatsappNumber = '',
  theme = 'light',
  title = 'Featured Diamond Cuts',
  subtitle = 'Signature silhouettes calibrated for bespoke and fine jewellery settings.',
  badge = 'Featured Selection',
  buttonLabel = 'Explore Complete Catalogue',
  buttonHref = '/collections',
}: FeaturedCutsProps) {
  if (!diamonds || diamonds.length === 0) {
    return null;
  }

  const isDark = theme === 'dark';
  const gridClass =
    diamonds.length === 1
      ? 'grid grid-cols-1 max-w-md mx-auto'
      : diamonds.length === 2
      ? 'grid grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto gap-8'
      : 'grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-7';

  return (
    <section
      className={`py-20 sm:py-24 border-t ${
        isDark
          ? 'bg-[#111111] text-white border-[#2A2722]'
          : 'bg-[#F7F5F0] text-[#111111] border-rajvi-borderLight'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <span className="text-[11px] uppercase tracking-[0.25em] text-rajvi-goldMuted font-semibold block mb-3">
              {badge}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight leading-tight">
              {title}
            </h2>
            <p
              className={`mt-3 text-sm sm:text-base leading-relaxed ${
                isDark ? 'text-white/70' : 'text-[#777777]'
              }`}
            >
              {subtitle}
            </p>
          </div>

          <a
            href={buttonHref}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-rajvi-goldMuted hover:text-[#111111] font-semibold transition-colors group shrink-0 whitespace-nowrap"
          >
            <span>{buttonLabel}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>

        <div className={gridClass}>
          {diamonds.map((diamond) => (
            <DiamondCard
              key={diamond.id}
              diamond={diamond}
              whatsappNumber={whatsappNumber}
              theme={theme}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
