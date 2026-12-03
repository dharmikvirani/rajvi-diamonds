'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';

interface CraftsmanshipSectionProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  items?: {
    id?: string;
    step: string;
    title: string;
    tagline: string;
    description: string;
    image_url: string;
    image_alt?: string;
    badge: string;
  }[];
}

export default function CraftsmanshipSection({
  title = 'Manufacturing & Craftsmanship',
  subtitle = 'From rough crystal selection to scaife polishing in Surat, explore the disciplined process behind our fancy cut diamonds.',
  badge = 'Surat Atelier Process',
  items,
}: CraftsmanshipSectionProps) {
  const [activeStep, setActiveStep] = useState(0);

  const defaultSteps = [
    {
      step: '01',
      title: 'Diamond Selection',
      tagline: 'Rough Evaluation & Shape Planning',
      description:
        'Each rough crystal is evaluated for optical transparency and natural grain structure before determining the ideal fancy-cut silhouette.',
      image_url:
        'https://res.cloudinary.com/b2fsbbzr/image/upload/v1796095901/rajvi-diamonds/craftsmanship-step-1-rough-selection.jpg',
      image_alt: 'Rough diamond evaluation and shape planning',
      badge: 'Crystal Planning',
    },
    {
      step: '02',
      title: 'Facet Planning',
      tagline: 'Geometric Contours & Proportions',
      description:
        'Facet proportions are calculated to shape distinctive geometry—whether the eight-fold dome of Rose Octagone or the curves of the Tulip cut.',
      image_url:
        'https://res.cloudinary.com/b2fsbbzr/image/upload/v1796095902/rajvi-diamonds/craftsmanship-step-2-facet-planning.jpg',
      image_alt: 'Diamond facet planning and geometric proportions',
      badge: 'Facet Geometry',
    },
    {
      step: '03',
      title: 'Expert Polishing',
      tagline: 'Hand-Polishing on the Scaife Wheel',
      description:
        'Skilled lapidaries in our Surat workshop hand-polish facet planes against the scaife wheel, achieving crisp junction lines and optical luster.',
      image_url: '/images/polish.jpeg',
      image_alt: 'Diamond hand-polishing on scaife wheel in Surat workshop',
      badge: 'Surat Lapidary',
    },
    {
      step: '04',
      title: 'Final Diamond',
      tagline: 'Quality Inspection & Calibrated Sizing',
      description:
        'Each finished diamond is inspected for symmetry, polish luster, and millimeter dimensions before parcel preparation.',
      image_url: '/images/cuts3.jpeg',
      image_alt: 'Final finished fancy cut diamond inspection',
      badge: 'Precision Sizing',
    },
  ];

  const steps = items && items.length > 0 ? items : defaultSteps;
  const currentStep = steps[activeStep] || steps[0];

  return (
    <section className="py-20 sm:py-24 bg-white text-[#111111] border-t border-rajvi-borderLight">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-[11px] uppercase tracking-[0.25em] text-rajvi-goldMuted font-semibold block mb-3">
            {badge}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#111111] leading-tight">
            {title}
          </h2>
          <p className="mt-3 text-[#777777] text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
            {subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Stage Photography */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#F7F5F0] border border-rajvi-borderLight p-2.5 group">
              <div className="relative w-full h-full overflow-hidden">
                <Image
                  src={currentStep.image_url || '/images/cuts2.jpeg'}
                  alt={currentStep.image_alt || currentStep.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/75 via-transparent to-transparent" />

                <div className="absolute bottom-4 left-4 right-4 p-4 bg-white/95 backdrop-blur-sm border border-rajvi-borderLight">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-rajvi-goldMuted block mb-1 font-semibold">
                    Stage {currentStep.step} • {currentStep.badge}
                  </span>
                  <p className="font-serif text-lg text-[#111111] font-normal">
                    {currentStep.title} — {currentStep.tagline}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Stage List */}
          <div className="lg:col-span-5 space-y-3.5">
            {steps.map((item, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  aria-pressed={isActive}
                  className={`w-full text-left p-5 border transition-colors duration-200 flex items-start gap-4 ${
                    isActive
                      ? 'bg-[#F7F5F0] border-rajvi-gold'
                      : 'bg-white border-rajvi-borderLight hover:border-rajvi-gold/60'
                  }`}
                >
                  <div
                    className={`font-serif text-2xl font-normal shrink-0 ${
                      isActive ? 'text-rajvi-gold' : 'text-[#777777]/50'
                    }`}
                  >
                    {item.step}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-serif text-lg font-medium text-[#111111]">
                        {item.title}
                      </h3>
                      {isActive && (
                        <CheckCircle2 className="w-4 h-4 text-rajvi-gold shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#777777] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
