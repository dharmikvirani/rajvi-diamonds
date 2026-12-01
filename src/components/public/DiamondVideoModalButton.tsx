'use client';

import React, { useEffect, useState } from 'react';
import { Play, RotateCw, X, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { DiamondVideo } from '@/lib/types';
import DiamondVideoPlayer from './DiamondVideoPlayer';

interface DiamondVideoModalButtonProps {
  mediaUrl?: string;
  videos?: DiamondVideo[];
  diamondName: string;
  diamondSlug: string;
  mode: 'spin360' | 'video';
}

/**
 * Interactive 360° Spin or Multi-Video Showcase badge and preview modal for Diamond Catalogue cards.
 */
export default function DiamondVideoModalButton({
  mediaUrl,
  videos,
  diamondName,
  diamondSlug,
  mode,
}: DiamondVideoModalButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const isSpin = mode === 'spin360';
  const videoList: DiamondVideo[] = isSpin
    ? mediaUrl
      ? [{ id: 'spin-1', url: mediaUrl, title: '360° View', display_order: 1 }]
      : []
    : videos && videos.length > 0
    ? videos
    : mediaUrl
    ? [{ id: 'vid-1', url: mediaUrl, title: 'Showcase Video', display_order: 1 }]
    : [];

  const currentItem = videoList[activeIdx] || videoList[0];
  const badgeLabel = isSpin
    ? '360° View'
    : videoList.length > 1
    ? `Videos (${videoList.length})`
    : 'Video';
  const modalSubtitle = isSpin ? '360° Diamond Spin' : 'Diamond Showcase Video';
  const detailHref = `/collections/${diamondSlug}?view=${isSpin ? '360' : 'video'}`;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!currentItem) return null;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setActiveIdx(0);
          setIsOpen(true);
        }}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold rounded-sm shadow-md transition-colors ${
          isSpin
            ? 'bg-rajvi-black/90 hover:bg-rajvi-black text-rajvi-goldLight border border-rajvi-gold/50'
            : 'bg-rajvi-gold hover:bg-rajvi-goldLight text-rajvi-black'
        }`}
        aria-label={`Watch ${diamondName} ${badgeLabel}`}
      >
        {isSpin ? (
          <RotateCw className="w-3 h-3" />
        ) : (
          <Play className="w-3 h-3 fill-current" />
        )}
        <span>{badgeLabel}</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${diamondName} ${modalSubtitle}`}
        >
          <div
            className="relative w-full max-w-3xl bg-[#141311] border border-rajvi-borderDark rounded-sm overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-rajvi-borderDark/80">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-rajvi-gold font-semibold block">
                  {modalSubtitle}
                  {videoList.length > 1 ? ` • ${activeIdx + 1} of ${videoList.length}` : ''}
                </span>
                <h3 className="font-serif text-lg text-white font-normal">
                  {diamondName}
                </h3>
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={detailHref}
                  className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-rajvi-gold hover:text-rajvi-goldLight font-semibold transition-colors"
                >
                  <span>Full Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-sm bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative aspect-video w-full bg-black">
              <DiamondVideoPlayer
                videoUrl={currentItem.url}
                title={currentItem.title || `${diamondName} ${modalSubtitle}`}
                autoPlay
                className="w-full h-full"
              />

              {videoList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveIdx((prev) => (prev - 1 + videoList.length) % videoList.length)}
                    aria-label="Previous video"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white hover:text-rajvi-gold border border-white/15 flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIdx((prev) => (prev + 1) % videoList.length)}
                    aria-label="Next video"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white hover:text-rajvi-gold border border-white/15 flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {videoList.length > 1 && (
              <div className="px-5 py-3 border-t border-rajvi-borderDark/80 flex items-center gap-2 overflow-x-auto bg-[#181714]">
                {videoList.map((vid, idx) => (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-[11px] uppercase tracking-wider font-semibold shrink-0 transition-colors border ${
                      activeIdx === idx
                        ? 'bg-rajvi-gold text-rajvi-black border-rajvi-gold'
                        : 'bg-[#1F1E1A] text-white/75 border-rajvi-borderDark hover:border-rajvi-gold/60 hover:text-white'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>{`Video ${idx + 1}`}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
