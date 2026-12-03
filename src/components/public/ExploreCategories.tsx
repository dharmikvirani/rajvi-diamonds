import React from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Category } from '@/lib/types';

interface ExploreCategoriesProps {
  categories: Category[];
  theme?: 'light' | 'dark';
  title?: string;
  subtitle?: string;
  badge?: string;
}

export default function ExploreCategories({
  categories,
  theme = 'light',
  title = 'Explore Fancy Cut Families',
  subtitle = 'Categorized by geometric discipline, botanical inspiration, and optical character.',
  badge = 'Cut Categories',
}: ExploreCategoriesProps) {
  if (!categories || categories.length === 0) return null;

  const isDark = theme === 'dark';

  return (
    <section
      aria-labelledby="cut-categories-heading"
      className={`py-20 sm:py-24 border-t ${
        isDark
          ? 'bg-[#111111] text-white border-[#2A2722]'
          : 'bg-white text-[#111111] border-rajvi-borderLight'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <span className="text-[11px] uppercase tracking-[0.25em] text-rajvi-goldMuted font-semibold block mb-3">
            {badge}
          </span>
          <h2
            id="cut-categories-heading"
            className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight"
          >
            {title}
          </h2>
          <p
            className={`mt-3 text-sm sm:text-base font-normal leading-relaxed ${
              isDark ? 'text-white/75' : 'text-[#777777]'
            }`}
          >
            {subtitle}
          </p>
        </div>

        {/* Responsive Grid: 1 col Mobile, 2 cols Tablet, 3 cols Desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`/collections?category=${cat.slug}`}
              className={`group flex flex-col h-full border transition-all duration-300 hover:-translate-y-0.5 ${
                isDark
                  ? 'border-[#2A2722] hover:border-rajvi-gold bg-[#171614]'
                  : 'border-rajvi-borderLight hover:border-rajvi-gold bg-[#F7F5F0]'
              }`}
            >
              {/* Uncropped 1:1 Image Frame matched to original navy satin backdrop */}
              <div className="w-full p-2.5 sm:p-3 bg-[#061126] border-b border-rajvi-borderLight/60">
                <div className="relative aspect-square w-full overflow-hidden bg-[#061126]">
                  <Image
                    src={
                      cat.image_url ||
                      'https://res.cloudinary.com/b2fsbbzr/image/upload/v1794978442/rose-octagone-cut.png'
                    }
                    alt={`${cat.name} diamond collection`}
                    fill
                    quality={95}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-contain object-center"
                  />
                </div>
              </div>

              {/* Clean Editorial Text Area Below Image (Never overlaps diamonds) */}
              <div
                className={`p-6 sm:p-7 flex flex-col flex-grow justify-between gap-5 ${
                  isDark ? 'bg-[#171614]' : 'bg-white'
                }`}
              >
                <div className="space-y-2.5">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-rajvi-goldMuted font-semibold block">
                    Cut Family
                  </span>
                  <h3
                    className={`font-serif text-2xl font-normal tracking-tight leading-snug transition-colors ${
                      isDark
                        ? 'text-white group-hover:text-rajvi-goldLight'
                        : 'text-[#111111] group-hover:text-rajvi-goldMuted'
                    }`}
                  >
                    {cat.name}
                  </h3>
                  <p
                    className={`text-xs sm:text-[13px] leading-relaxed line-clamp-3 ${
                      isDark ? 'text-white/75' : 'text-[#777777]'
                    }`}
                  >
                    {cat.description}
                  </p>
                </div>

                <div
                  className={`pt-4 border-t flex items-center justify-between text-[11px] uppercase tracking-[0.18em] font-semibold ${
                    isDark
                      ? 'border-[#2A2722] text-rajvi-goldLight'
                      : 'border-rajvi-lightGrey text-[#111111] group-hover:text-rajvi-goldMuted'
                  }`}
                >
                  <span>Explore Collection</span>
                  <ArrowUpRight className="w-4 h-4 text-rajvi-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
