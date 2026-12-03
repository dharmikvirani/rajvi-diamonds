'use client';

import React from 'react';
import { DiamondSize } from '@/lib/types';
import { formatSizeMm } from '@/lib/utils';
import { Info, Check } from 'lucide-react';

interface DiamondSizeSelectorProps {
  sizes: DiamondSize[];
  selectedSize: number | null;
  onSelectSize: (size: number | null) => void;
}

export default function DiamondSizeSelector({
  sizes,
  selectedSize,
  onSelectSize,
}: DiamondSizeSelectorProps) {
  // Only display sizes marked active and available
  const availableSizes = sizes
    .filter((s) => s.is_available)
    .sort((a, b) => a.size_mm - b.size_mm);

  if (availableSizes.length === 0) {
    return (
      <div className="bg-rajvi-offWhite border border-rajvi-borderLight p-4 rounded-sm">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-rajvi-gold shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs uppercase tracking-wider font-semibold text-rajvi-textDark">
              Custom Sizing & Parcel Availability
            </h4>
            <p className="text-xs text-rajvi-textMuted mt-1 leading-relaxed">
              Sizes for this cut are tailored upon order. Please specify your desired dimensions in the inquiry form or on WhatsApp.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider font-semibold text-[#111111]">
          Available Sizes (Millimeters)
        </span>
        {selectedSize && (
          <button
            type="button"
            onClick={() => onSelectSize(null)}
            className="text-[11px] text-rajvi-goldMuted hover:text-[#111111] underline"
          >
            Clear Size
          </button>
        )}
      </div>

      {/* Interactive Size Pills */}
      <div className="flex flex-wrap gap-2">
        {availableSizes.map((item) => {
          const isSelected = selectedSize === item.size_mm;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectSize(isSelected ? null : item.size_mm)}
              className={`px-3.5 py-2 rounded-sm text-xs font-semibold tracking-wider transition-colors border flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-[#111111] text-rajvi-goldLight border-[#111111]'
                  : 'bg-[#F7F5F0] text-[#111111] border-rajvi-borderLight hover:border-rajvi-gold'
              }`}
            >
              {isSelected && <Check className="w-3.5 h-3.5 text-rajvi-gold" />}
              <span>{formatSizeMm(item.size_mm)}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-start gap-2 text-[11px] text-[#777777] bg-[#F7F5F0] p-2.5 rounded-sm border border-rajvi-borderLight/60">
        <Info className="w-3.5 h-3.5 text-rajvi-gold shrink-0 mt-0.5" />
        <p>
          Sizes reflect workshop calibration. Availability and delivery timelines are confirmed upon inquiry.
        </p>
      </div>
    </div>
  );
}
