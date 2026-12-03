import React from 'react';

interface WhyChooseUsProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  items?: {
    id?: string;
    number?: string;
    title: string;
    description: string;
    icon?: string;
  }[];
}

export default function WhyChooseUs({
  title = 'Why Rajvi Diamonds',
  subtitle = 'The core principles guiding our lapidary discipline and long-term trade relationships.',
  badge = 'Atelier Standards',
  items,
}: WhyChooseUsProps) {
  const defaultPropositions = [
    {
      number: '01',
      title: 'Precision Craftsmanship',
      description:
        'Every diamond reflects careful attention to detail, with facet proportions calibrated for optical light performance.',
    },
    {
      number: '02',
      title: 'Consistent Selection',
      description:
        'Focused on carefully graded clarity, polish luster, and symmetry across single stones and matched parcels.',
    },
    {
      number: '03',
      title: 'Distinctive Cuts',
      description:
        'Specialized in non-traditional fancy silhouettes—from the eight-fold Rose Octagone to bespoke custom geometries.',
    },
    {
      number: '04',
      title: 'Direct Trade Inquiry',
      description:
        'Direct communication via WhatsApp and Email for sizing confirmation, availability, and custom cutting needs.',
    },
  ];

  const propositions = items && items.length > 0 ? items : defaultPropositions;

  return (
    <section className="bg-[#F7F5F0] text-[#111111] py-20 sm:py-24 border-t border-rajvi-borderLight">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-[11px] uppercase tracking-[0.25em] text-rajvi-goldMuted font-semibold block mb-3">
            {badge}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#111111] font-normal tracking-tight leading-tight">
            {title}
          </h2>
          <p className="mt-3 text-[#777777] text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
            {subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
          {propositions.map((item, idx) => {
            const displayNumber = item.number || (idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`);
            return (
              <div
                key={'id' in item && item.id ? item.id : idx}
                className="bg-white border border-rajvi-borderLight p-7 sm:p-8 flex flex-col justify-between transition-colors duration-200 hover:border-rajvi-gold"
              >
                <div>
                  <span className="font-serif text-2xl text-rajvi-gold font-normal block mb-5">
                    {displayNumber}
                  </span>

                  <h3 className="font-serif text-xl sm:text-2xl text-[#111111] mb-3 font-normal">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#777777] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-rajvi-lightGrey">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-rajvi-goldMuted font-semibold">
                    Surat Lapidary Standard
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
