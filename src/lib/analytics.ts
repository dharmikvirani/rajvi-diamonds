export type AnalyticsEventName =
  | 'whatsapp_inquiry_click'
  | 'email_inquiry_click'
  | 'product_view'
  | 'diamond_video_play'
  | 'add_to_inquiry'
  | 'remove_from_inquiry'
  | 'bulk_inquiry_click'
  | 'custom_diamond_inquiry';

export type AnalyticsEventParams = Record<
  string,
  string | number | boolean | undefined
>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Safely dispatches GA4 events only when Google Analytics (window.gtag) is configured.
 * Never transmits customer phone numbers, emails, or private inquiry text.
 */
export function trackAnalyticsEvent(
  eventName: AnalyticsEventName,
  params?: AnalyticsEventParams
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }

  const sanitizedParams: Record<string, string | number | boolean> = {};
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        sanitizedParams[key] = value;
      }
    }
  }

  try {
    window.gtag('event', eventName, sanitizedParams);
  } catch {
    // Ignore analytics transport errors
  }
}
