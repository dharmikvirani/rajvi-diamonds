'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play } from 'lucide-react';
import { parseVideoUrl } from '@/lib/utils';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface DiamondVideoPlayerProps {
  videoUrl: string;
  title: string;
  diamondName?: string;
  posterUrl?: string;
  autoPlay?: boolean;
  className?: string;
}

/**
 * Shared silent, download-protected diamond video & 360° spin player.
 * Lazy-loads video metadata (`preload="metadata"`), supports poster images,
 * and fires `diamond_video_play` analytics when configured.
 */
export default function DiamondVideoPlayer({
  videoUrl,
  title,
  diamondName,
  posterUrl,
  autoPlay = false,
  className = 'w-full h-full',
}: DiamondVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasTrackedPlayRef = useRef(false);
  const source = parseVideoUrl(videoUrl, { mute: true });

  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [progress, setProgress] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  useEffect(() => {
    const el = videoRef.current;
    hasTrackedPlayRef.current = false;
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    el.volume = 0;
    setProgress(0);

    if (autoPlay) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [source.src, autoPlay]);

  if (!source.src) return null;

  if (source.type === 'iframe') {
    return (
      <div
        className={`relative ${className} bg-black select-none`}
        onContextMenu={(e) => e.preventDefault()}
      >
        <iframe
          src={source.src}
          title={title}
          loading="lazy"
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = videoRef.current;
    if (!el || !duration) return;
    const nextTime = (parseFloat(e.target.value) / 100) * duration;
    el.currentTime = nextTime;
    setProgress(parseFloat(e.target.value));
  };

  const handleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (container.requestFullscreen) {
      container.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative ${className} bg-black select-none group/player overflow-hidden`}
    >
      <video
        ref={videoRef}
        src={source.src}
        poster={posterUrl}
        preload="metadata"
        autoPlay={autoPlay}
        loop
        muted
        playsInline
        disablePictureInPicture
        controlsList="nodownload noplaybackrate"
        draggable={false}
        onClick={togglePlay}
        onPlay={() => {
          setIsPlaying(true);
          if (!hasTrackedPlayRef.current) {
            hasTrackedPlayRef.current = true;
            trackAnalyticsEvent('diamond_video_play', {
              diamond_name: diamondName || title,
            });
          }
        }}
        onPause={() => setIsPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => {
          const dur = e.currentTarget.duration || 0;
          if (dur > 0) {
            setDuration(dur);
            setProgress((e.currentTarget.currentTime / dur) * 100);
          }
        }}
        onVolumeChange={(e) => {
          if (!e.currentTarget.muted || e.currentTarget.volume !== 0) {
            e.currentTarget.muted = true;
            e.currentTarget.volume = 0;
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
        className="w-full h-full object-contain bg-black cursor-pointer"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3.5 py-2.5 flex items-center gap-3 opacity-95 sm:opacity-0 sm:group-hover/player:opacity-100 transition-opacity"
      >
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className="p-1.5 rounded-sm bg-white/10 hover:bg-rajvi-gold text-white hover:text-black transition-colors shrink-0"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current" />
          )}
        </button>

        <input
          type="range"
          min={0}
          max={100}
          step={0.1}
          value={progress}
          onChange={handleSeek}
          aria-label="Seek video"
          className="flex-1 h-1 accent-[#B69A69] cursor-pointer bg-white/25 rounded-full"
        />

        <button
          type="button"
          onClick={handleFullscreen}
          aria-label="Toggle fullscreen"
          className="p-1.5 rounded-sm bg-white/10 hover:bg-rajvi-gold text-white hover:text-black transition-colors shrink-0"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
