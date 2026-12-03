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
  title = 'Diamond Collection Categories',
  subtitle = 'Categorized by geometric discipline, botanical inspiration, and optical character.',
  badge = 'Cut Families',
}: ExploreCategoriesProps) {
  if (!categories || categories.length === 0) return null;

  const isDark = theme === 'dark';

  return (
    <section
      className={`py-20 sm:py-24 border-t ${
        isDark
          ? 'bg-[#111111] text-white border-[#2A2722]'
          : 'bg-white text-[#111111] border-rajvi-borderLight'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-[11px] uppercase tracking-[0.25em] text-rajvi-goldMuted font-semibold block mb-3">
            {badge}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight">
            {title}
          </h2>
          <p
            className={`mt-3 text-sm sm:text-base font-normal ${
              isDark ? 'text-white/75' : 'text-[#777777]'
            }`}
          >
            {subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`/collections?category=${cat.slug}`}
              className={`group relative aspect-[4/5] overflow-hidden border transition-colors duration-300 flex flex-col justify-end p-6 sm:p-8 ${
                isDark
                  ? 'border-[#2A2722] hover:border-rajvi-gold bg-[#171614]'
                  : 'border-rajvi-borderLight hover:border-rajvi-gold bg-[#F7F5F0]'
              }`}
            >
              <Image
                src={
                  cat.image_url ||
                  'https://res.cloudinary.com/b2fsbbzr/image/upload/v1794978442/rose-octagone-cut.png'
                }
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
              />
              {/* Strong bottom scrim for consistent editorial contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/95 via-[#111111]/45 to-transparent" />

              <div className="relative z-10 space-y-2">
                <span className="text-[10px] uppercase tracking-[0.22em] text-rajvi-goldLight font-semibold block">
                  Collection
                </span>
                <h3 className="font-serif text-2xl text-white group-hover:text-rajvi-goldLight transition-colors font-normal flex items-center justify-between gap-2">
                  <span>{cat.name}</span>
                  <ArrowUpRight className="w-5 h-5 text-rajvi-goldLight shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </h3>
                <p className="text-xs text-white/85 line-clamp-2 leading-relaxed font-normal">
                  {cat.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
