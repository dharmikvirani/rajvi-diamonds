import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format diamond size in millimeters (e.g. "4.5 mm")
 */
export function formatSizeMm(size: number): string {
  // Check if integer or decimal
  const str = Number.isInteger(size) ? size.toFixed(0) : size.toFixed(1);
  return `${str} mm`;
}

/**
 * Generates WhatsApp click-to-chat URL with prefilled message
 */
export function generateWhatsAppUrl(options: {
  phoneNumber: string;
  diamondName?: string;
  selectedSize?: string | number | null;
  color?: string | null;
  clarity?: string | null;
  pageUrl?: string;
  customMessage?: string;
}): string {
  // Strip non-numeric characters except leading plus
  let cleanNumber = options.phoneNumber.replace(/[^0-9]/g, '');
  if (cleanNumber.startsWith('00')) {
    cleanNumber = cleanNumber.substring(2);
  }

  let message = '';

  if (options.customMessage) {
    message = options.customMessage;
  } else if (options.diamondName) {
    const sizeStr = options.selectedSize
      ? typeof options.selectedSize === 'number'
        ? formatSizeMm(options.selectedSize)
        : options.selectedSize
      : null;

    const specs: string[] = [];
    if (sizeStr) specs.push(`Size: ${sizeStr}`);
    if (options.color) specs.push(`Color: ${options.color}`);
    if (options.clarity) specs.push(`Clarity: ${options.clarity}`);

    const specsSuffix = specs.length > 0 ? ` (${specs.join(', ')})` : '';

    message = `Hello Rajvi Diamonds, I am interested in inquiring about ${options.diamondName}${specsSuffix}. Please share availability and details.`;

    if (options.pageUrl) {
      message += `\nReference: ${options.pageUrl}`;
    }
  } else {
    message = `Hello Rajvi Diamonds, I am interested in exploring your fancy diamond cuts. Please connect with me.`;
  }

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export interface ParsedVideoSource {
  type: 'iframe' | 'video';
  src: string;
}

/**
 * Adds Cloudinary `ac_none` audio-stripping transformation to `/video/upload/` URLs.
 */
export function stripCloudinaryVideoAudio(rawUrl: string): string {
  const url = (rawUrl || '').trim();
  if (!url.includes('res.cloudinary.com') || !url.includes('/video/upload/')) {
    return url;
  }
  if (url.includes('/video/upload/ac_none')) {
    return url;
  }
  return url.replace('/video/upload/', '/video/upload/ac_none/');
}

/**
 * Normalizes YouTube, Vimeo, external 360° viewers, or direct video (Cloudinary/MP4/WebM) URLs for embedded playback.
 */
export function parseVideoUrl(rawUrl: string, options?: { mute?: boolean }): ParsedVideoSource {
  const url = (rawUrl || '').trim();
  if (!url) return { type: 'video', src: '' };
  const shouldMute = options?.mute !== false;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    // YouTube watch / shorts / embed / youtu.be
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id) {
        return {
          type: 'iframe',
          src: `https://www.youtube.com/embed/${id}?rel=0${shouldMute ? '&mute=1' : ''}`,
        };
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      let id = parsed.searchParams.get('v');
      if (!id) {
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') {
          id = parts[1] || null;
        }
      }
      if (id) {
        return {
          type: 'iframe',
          src: `https://www.youtube.com/embed/${id}?rel=0${shouldMute ? '&mute=1' : ''}`,
        };
      }
    }

    // Vimeo standard / player URLs
    if (host === 'vimeo.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const id = parts.find((p) => /^\d+$/.test(p));
      if (id) {
        return {
          type: 'iframe',
          src: `https://player.vimeo.com/video/${id}${shouldMute ? '?muted=1' : ''}`,
        };
      }
    }

    if (host === 'player.vimeo.com') {
      const sep = parsed.search ? '&' : '?';
      return {
        type: 'iframe',
        src: shouldMute && !parsed.searchParams.has('muted') ? `${url}${sep}muted=1` : url,
      };
    }

    // Dedicated external 360° diamond viewers (iframe) when URL is not a direct video file
    const lowerPath = parsed.pathname.toLowerCase();
    const isDirectVideoFile = /\.(mp4|webm|mov|m4v|ogg)$/i.test(lowerPath);
    if (
      !isDirectVideoFile &&
      (host.includes('v360') || host.includes('loupe360') || host.includes('gem360') || lowerPath.includes('vision360'))
    ) {
      return { type: 'iframe', src: url };
    }
  } catch {
    // Fall through to direct <video> playback for relative or unparsed URLs
  }

  return {
    type: 'video',
    src: shouldMute ? stripCloudinaryVideoAudio(url) : url,
  };
}

/**
 * Format ISO date for display
 */
export function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(d);
  } catch {
    return isoString;
  }
}
