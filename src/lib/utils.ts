import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Serializes structured data for an inline HTML script element. */
export function serializeJsonLd(value: object): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

/** Keeps CSV cells containing contact or inquiry text from being interpreted as formulas. */
export function escapeCsvCell(value: string | null | undefined): string {
  const text = value ?? '';
  const safeText = /^[\t\r\n]|^\s*[=+\-@＝＋－＠]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

/**
 * Format diamond size in millimeters (e.g. "4.5 mm")
 */
export function formatSizeMm(size: number): string {
  const str = Number.isInteger(size) ? size.toFixed(0) : size.toFixed(1);
  return `${str} mm`;
}

/**
 * Normalizes a WhatsApp phone number to digits only.
 */
export function cleanWhatsAppPhone(phoneNumber: string): string {
  let cleanNumber = (phoneNumber || '').replace(/[^0-9]/g, '');
  if (cleanNumber.startsWith('00')) {
    cleanNumber = cleanNumber.substring(2);
  }
  return cleanNumber;
}

export interface DiamondInquiryMessageInput {
  diamondName: string;
  collectionName?: string | null;
  selectedSize?: string | number | null;
  customSize?: string | null;
  color?: string | null;
  clarity?: string | null;
  quantity?: string | number | null;
  additionalRequirements?: string | null;
  pageUrl?: string | null;
}

/**
 * Formats the standard structured diamond inquiry message shared by WhatsApp & Email.
 * Omits empty or unavailable fields.
 */
export function buildSingleDiamondInquiryMessage(input: DiamondInquiryMessageInput): string {
  const sizeParts: string[] = [];
  if (input.selectedSize !== undefined && input.selectedSize !== null && String(input.selectedSize).trim() !== '') {
    sizeParts.push(
      typeof input.selectedSize === 'number'
        ? formatSizeMm(input.selectedSize)
        : String(input.selectedSize).trim()
    );
  }
  if (input.customSize && input.customSize.trim() !== '') {
    sizeParts.push(`Custom: ${input.customSize.trim()}`);
  }
  const sizeLine = sizeParts.join(' / ');

  const lines: string[] = [
    'Hello Rajvi Diamonds,',
    '',
    'I am interested in the following diamond:',
    '',
    `Diamond: ${input.diamondName.trim()}`,
  ];

  if (input.collectionName && input.collectionName.trim()) {
    lines.push(`Collection: ${input.collectionName.trim()}`);
  }
  if (sizeLine) {
    lines.push(`Size: ${sizeLine}`);
  }
  if (input.color && input.color.trim()) {
    lines.push(`Color: ${input.color.trim()}`);
  }
  if (input.clarity && input.clarity.trim()) {
    lines.push(`Clarity: ${input.clarity.trim()}`);
  }
  if (input.quantity !== undefined && input.quantity !== null && String(input.quantity).trim() !== '') {
    lines.push(`Quantity: ${String(input.quantity).trim()}`);
  }
  if (input.additionalRequirements && input.additionalRequirements.trim()) {
    lines.push(`Additional Requirements: ${input.additionalRequirements.trim()}`);
  }
  if (input.pageUrl && input.pageUrl.trim()) {
    lines.push('');
    lines.push(`Product Link: ${input.pageUrl.trim()}`);
  }

  lines.push('');
  lines.push('Please share availability, quotation, and delivery details.');
  lines.push('');
  lines.push('Thank you.');

  return lines.join('\n');
}

/**
 * Generates WhatsApp click-to-chat URL with properly URL-encoded prefilled message.
 */
export function generateWhatsAppUrl(options: {
  phoneNumber: string;
  diamondName?: string;
  collectionName?: string | null;
  selectedSize?: string | number | null;
  customSize?: string | null;
  color?: string | null;
  clarity?: string | null;
  quantity?: string | number | null;
  additionalRequirements?: string | null;
  pageUrl?: string | null;
  customMessage?: string;
}): string {
  const cleanNumber = cleanWhatsAppPhone(options.phoneNumber);

  let message = '';
  if (options.customMessage) {
    message = options.customMessage;
  } else if (options.diamondName) {
    message = buildSingleDiamondInquiryMessage({
      diamondName: options.diamondName,
      collectionName: options.collectionName,
      selectedSize: options.selectedSize,
      customSize: options.customSize,
      color: options.color,
      clarity: options.clarity,
      quantity: options.quantity,
      additionalRequirements: options.additionalRequirements,
      pageUrl: options.pageUrl,
    });
  } else {
    message = [
      'Hello Rajvi Diamonds,',
      '',
      'I am interested in exploring your fancy-cut diamond collections. Please share availability and trade details.',
      '',
      'Thank you.',
    ].join('\n');
  }

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a mailto: URL with properly encoded subject and body.
 */
export function buildMailtoUrl(email: string, subject: string, body: string): string {
  const cleanEmail = (email || '').trim();
  const params = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return `mailto:${cleanEmail}?${params}`;
}

export interface BulkShortlistItemInput {
  diamondName: string;
  collectionName?: string;
  selectedSize?: string;
  customSize?: string;
  color?: string;
  clarity?: string;
  quantity: number;
  additionalRequirements?: string;
  productUrl: string;
}

/**
 * Formats a multi-diamond inquiry shortlist into a single structured message.
 */
export function buildBulkInquiryMessage(items: BulkShortlistItemInput[]): string {
  const lines: string[] = [
    'Hello Rajvi Diamonds,',
    '',
    `I would like to inquire about the following ${items.length === 1 ? 'diamond cut' : `${items.length} diamond cuts`}:`,
    '',
  ];

  items.forEach((item, index) => {
    lines.push(`${index + 1}. Diamond: ${item.diamondName}`);
    if (item.collectionName) lines.push(`   Collection: ${item.collectionName}`);
    const sizeCombined = [
      item.selectedSize || '',
      item.customSize ? `Custom: ${item.customSize}` : '',
    ]
      .filter(Boolean)
      .join(' / ');
    if (sizeCombined) lines.push(`   Size: ${sizeCombined}`);
    if (item.color) lines.push(`   Color: ${item.color}`);
    if (item.clarity) lines.push(`   Clarity: ${item.clarity}`);
    if (item.quantity > 0) lines.push(`   Quantity: ${item.quantity}`);
    if (item.additionalRequirements?.trim()) {
      lines.push(`   Additional Requirements: ${item.additionalRequirements.trim()}`);
    }
    if (item.productUrl) lines.push(`   Product Link: ${item.productUrl}`);
    lines.push('');
  });

  lines.push('Please share availability, quotation, and delivery details.');
  lines.push('');
  lines.push('Thank you.');

  return lines.join('\n');
}

export interface CustomDiamondInquiryInput {
  shape: string;
  size: string;
  color?: string;
  clarity?: string;
  quantity?: string;
  additionalRequirements?: string;
}

/**
 * Formats a structured custom diamond manufacturing inquiry message.
 */
export function buildCustomDiamondInquiryMessage(input: CustomDiamondInquiryInput): string {
  const lines: string[] = [
    'Hello Rajvi Diamonds,',
    '',
    'I have a custom diamond manufacturing requirement:',
    '',
  ];

  if (input.shape.trim()) lines.push(`Required Shape: ${input.shape.trim()}`);
  if (input.size.trim()) lines.push(`Required Size: ${input.size.trim()}`);
  if (input.color?.trim()) lines.push(`Color: ${input.color.trim()}`);
  if (input.clarity?.trim()) lines.push(`Clarity: ${input.clarity.trim()}`);
  if (input.quantity?.trim()) lines.push(`Quantity: ${input.quantity.trim()}`);
  if (input.additionalRequirements?.trim()) {
    lines.push(`Additional Requirements: ${input.additionalRequirements.trim()}`);
  }

  lines.push('');
  lines.push('Please share feasibility, quotation, and estimated delivery timeline.');
  lines.push('');
  lines.push('Thank you.');

  return lines.join('\n');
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

    const lowerPath = parsed.pathname.toLowerCase();
    const isDirectVideoFile = /\.(mp4|webm|mov|m4v|ogg)$/i.test(lowerPath);
    if (
      !isDirectVideoFile &&
      (host.includes('v360') || host.includes('loupe360') || host.includes('gem360') || lowerPath.includes('vision360'))
    ) {
      return { type: 'iframe', src: url };
    }
  } catch {
    // Fall through to direct <video> playback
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
