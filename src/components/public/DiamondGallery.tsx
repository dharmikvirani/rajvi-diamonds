'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  ZoomIn,
  Play,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCw,
} from 'lucide-react';
import { DiamondImage, DiamondVideo } from '@/lib/types';
import DiamondVideoPlayer from './DiamondVideoPlayer';

interface DiamondGalleryProps {
  images: DiamondImage[];
  diamondName: string;
  spin360Url?: string | null;
  videoUrl?: string | null;
  videos?: DiamondVideo[];
  initialMedia?: 'image' | 'spin360' | 'video';
}

export default function DiamondGallery({
  images,
  diamondName,
  spin360Url,
  videoUrl,
  videos,
  initialMedia = 'image',
}: DiamondGalleryProps) {
  const galleryVideos: DiamondVideo[] =
    videos && videos.length > 0
      ? videos
      : videoUrl
      ? [{ id: 'vid-1', url: videoUrl, title: 'Video', display_order: 1 }]
      : [];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [activeMedia, setActiveMedia] = useState<'image' | 'spin360' | 'video'>(
    initialMedia === 'spin360' && spin360Url
      ? 'spin360'
      : initialMedia === 'video' && galleryVideos.length > 0
      ? 'video'
      : 'image'
  );

  const galleryImages =
    images && images.length > 0
      ? images
      : [
          {
            id: 'fallback-1',
            diamond_id: 'temp',
            image_url:
              'https://res.cloudinary.com/b2fsbbzr/image/upload/v1794978442/rose-octagone-cut.png',
            alt_text: diamondName,
            is_primary: true,
            display_order: 1,
            view_tag: 'front',
            created_at: new Date().toISOString(),
          },
        ];

  const currentImage = galleryImages[selectedIndex] || galleryImages[0];
  const primaryPosterUrl =
    galleryImages.find((img) => img.is_primary)?.image_url || galleryImages[0]?.image_url;

  const getViewLabel = (img: DiamondImage, idx: number) => {
    if (img.view_tag && img.view_tag !== 'general') {
      switch (img.view_tag.toLowerCase()) {
        case 'front':
          return 'Front View';
        case 'side':
          return 'Side View';
        case 'close_up':
        case 'close-up':
          return 'Close-Up';
        case 'table':
          return 'Crown & Table';
        case 'hand':
          return 'Hand Scale';
        default:
          return img.view_tag;
      }
    }
    if (idx === 0) return 'Front View';
    if (idx === 1) return 'Side View';
    if (idx === 2) return 'Close-Up';
    return `View ${idx + 1}`;
  };

  const currentViewLabel = getViewLabel(currentImage, selectedIndex);

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedIndex((prev) => (prev + 1) % galleryImages.length);
    setActiveMedia('image');
  };

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
    setActiveMedia('image');
  };

  useEffect(() => {
    if (!isLightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev + 1) % galleryImages.length);
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLightboxOpen, galleryImages.length]);

  return (
    <div className="flex flex-col space-y-4 select-none">
      {/* Perspective & Media Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {galleryImages.map((img, idx) => {
          const label = getViewLabel(img, idx);
          const isActive = activeMedia === 'image' && selectedIndex === idx;
          return (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                setSelectedIndex(idx);
                setActiveMedia('image');
                setIsZoomed(false);
              }}
              className={`px-3 py-1.5 text-[11px] uppercase tracking-wider rounded-sm transition-colors font-medium border ${
                isActive
                  ? 'bg-[#111111] text-rajvi-goldLight border-[#111111]'
                  : 'bg-white text-[#111111] border-rajvi-borderLight hover:border-rajvi-gold'
              }`}
            >
              {label}
            </button>
          );
        })}

        {spin360Url && (
          <button
            type="button"
            onClick={() => setActiveMedia('spin360')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-wider rounded-sm transition-colors font-medium border ${
              activeMedia === 'spin360'
                ? 'bg-[#111111] text-rajvi-goldLight border-[#111111]'
                : 'bg-white text-[#111111] border-rajvi-borderLight hover:border-rajvi-gold'
            }`}
          >
            <RotateCw className="w-3 h-3" />
            <span>360° View</span>
          </button>
        )}

        {galleryVideos.map((vid, idx) => {
          const isActive = activeMedia === 'video' && selectedVideoIndex === idx;
          const tabLabel = galleryVideos.length > 1 ? `Video ${idx + 1}` : 'Video';

          return (
            <button
              key={vid.id}
              type="button"
              onClick={() => {
                setSelectedVideoIndex(idx);
                setActiveMedia('video');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-wider rounded-sm transition-colors font-medium border ${
                isActive
                  ? 'bg-rajvi-gold text-[#111111] border-rajvi-gold font-semibold'
                  : 'bg-white text-[#111111] border-rajvi-borderLight hover:border-rajvi-gold'
              }`}
            >
              <Play className="w-3 h-3 fill-current" />
              <span>{tabLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Main Media Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#F7F5F0] border border-rajvi-borderLight group">
        {activeMedia === 'spin360' && spin360Url ? (
          <div className="relative w-full h-full flex items-center justify-center bg-black">
            <DiamondVideoPlayer
              videoUrl={spin360Url}
              title={`${diamondName} 360° View`}
              diamondName={diamondName}
              posterUrl={primaryPosterUrl}
              autoPlay
              className="w-full h-full"
            />
          </div>
        ) : activeMedia === 'video' && galleryVideos[selectedVideoIndex] ? (
          <div className="relative w-full h-full flex items-center justify-center bg-black">
            <DiamondVideoPlayer
              videoUrl={galleryVideos[selectedVideoIndex].url}
              title={galleryVideos[selectedVideoIndex].title || `${diamondName} Video`}
              diamondName={diamondName}
              posterUrl={primaryPosterUrl}
              autoPlay
              className="w-full h-full"
            />
            {galleryVideos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedVideoIndex(
                      (prev) => (prev - 1 + galleryVideos.length) % galleryVideos.length
                    )
                  }
                  aria-label="Previous diamond video"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 text-white hover:bg-black hover:text-rajvi-gold border border-white/20 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedVideoIndex((prev) => (prev + 1) % galleryVideos.length)
                  }
                  aria-label="Next diamond video"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 text-white hover:bg-black hover:text-rajvi-gold border border-white/20 flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        ) : (
          <div
            className="relative w-full h-full cursor-zoom-in"
            onClick={() => setIsZoomed((prev) => !prev)}
          >
            <Image
              src={currentImage.image_url}
              alt={currentImage.alt_text || `${diamondName} — ${currentViewLabel}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className={`object-cover object-center transition-transform duration-500 ${
                isZoomed ? 'scale-150' : 'group-hover:scale-[1.03]'
              }`}
            />

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous diamond image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-[#111111] hover:text-rajvi-gold flex items-center justify-center shadow-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next diamond image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-[#111111] hover:text-rajvi-gold flex items-center justify-center shadow-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Zoom & Fullscreen Controls */}
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed((prev) => !prev);
                }}
                className="bg-[#111111]/75 hover:bg-[#111111] text-white backdrop-blur-sm px-2.5 py-1.5 rounded-sm text-[11px] flex items-center gap-1.5 transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5 text-rajvi-gold" />
                <span>{isZoomed ? 'Reset' : 'Zoom'}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLightboxOpen(true);
                }}
                aria-label="Open fullscreen image zoom"
                className="bg-[#111111]/75 hover:bg-[#111111] text-white backdrop-blur-sm p-1.5 rounded-sm flex items-center justify-center transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5 text-rajvi-gold" />
              </button>
            </div>

            {/* Clean View Label (no overlapping second badge) */}
            <div className="absolute bottom-3 right-3 bg-[#111111]/80 text-white px-2.5 py-1 rounded-sm text-[10px] uppercase tracking-wider font-medium backdrop-blur-sm">
              {currentViewLabel} ({selectedIndex + 1}/{galleryImages.length})
            </div>
          </div>
        )}
      </div>

      {/* Thumbnails Strip */}
      {(galleryImages.length > 1 || Boolean(spin360Url) || galleryVideos.length > 0) && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {galleryImages.map((img, idx) => {
            const isSelected = activeMedia === 'image' && selectedIndex === idx;

            return (
              <button
                key={img.id}
                type="button"
                onClick={() => {
                  setSelectedIndex(idx);
                  setActiveMedia('image');
                  setIsZoomed(false);
                }}
                aria-label={`View ${getViewLabel(img, idx)}`}
                className={`relative w-16 h-16 sm:w-20 sm:h-20 overflow-hidden border-2 shrink-0 transition-all ${
                  isSelected
                    ? 'border-rajvi-gold'
                    : 'border-rajvi-borderLight hover:border-rajvi-gold/60 opacity-75 hover:opacity-100'
                }`}
              >
                <Image
                  src={img.image_url}
                  alt={img.alt_text || `${diamondName} ${getViewLabel(img, idx)}`}
                  fill
                  sizes="80px"
                  className="object-cover object-center"
                />
              </button>
            );
          })}

          {spin360Url && (
            <button
              type="button"
              onClick={() => setActiveMedia('spin360')}
              aria-label="View 360 spin"
              className={`relative w-16 h-16 sm:w-20 sm:h-20 overflow-hidden border-2 shrink-0 flex flex-col items-center justify-center gap-1 bg-[#111111] transition-colors ${
                activeMedia === 'spin360'
                  ? 'border-rajvi-gold text-rajvi-gold'
                  : 'border-rajvi-borderLight hover:border-rajvi-gold/60 text-white/75 hover:text-white'
              }`}
            >
              <RotateCw className="w-5 h-5" />
              <span className="text-[9px] uppercase tracking-wider">360°</span>
            </button>
          )}

          {galleryVideos.map((vid, idx) => {
            const isSelected = activeMedia === 'video' && selectedVideoIndex === idx;

            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => {
                  setSelectedVideoIndex(idx);
                  setActiveMedia('video');
                }}
                aria-label={`Play video ${idx + 1}`}
                className={`relative w-16 h-16 sm:w-20 sm:h-20 overflow-hidden border-2 shrink-0 flex flex-col items-center justify-center gap-1 bg-[#111111] transition-colors ${
                  isSelected
                    ? 'border-rajvi-gold text-rajvi-gold'
                    : 'border-rajvi-borderLight hover:border-rajvi-gold/60 text-white/75 hover:text-white'
                }`}
              >
                <Play className="w-5 h-5 fill-current" />
                <span className="text-[9px] uppercase tracking-wider">
                  {galleryVideos.length > 1 ? `Vid ${idx + 1}` : 'Video'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen High-Resolution Zoom Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 backdrop-blur-md"
          onClick={() => setIsLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${diamondName} fullscreen image viewer`}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-5 right-5 text-white hover:text-rajvi-gold p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-50"
            aria-label="Close fullscreen view"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-5xl max-h-[80vh] w-full h-[75vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={currentImage.image_url}
              alt={currentImage.alt_text || diamondName}
              fill
              sizes="95vw"
              quality={95}
              className="object-contain"
              priority
            />
          </div>

          <div
            className="mt-4 flex items-center justify-between w-full max-w-4xl text-white text-xs px-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <span className="font-serif text-base text-rajvi-goldLight">{diamondName}</span>
              <span className="text-white/60 ml-2">({currentViewLabel})</span>
            </div>

            {galleryImages.length > 1 && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-3 py-1.5 rounded-sm bg-white/15 hover:bg-white/30 text-white transition-colors"
                >
                  Previous
                </button>
                <span className="text-white/70">
                  {selectedIndex + 1} of {galleryImages.length}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-3 py-1.5 rounded-sm bg-white/15 hover:bg-white/30 text-white transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
