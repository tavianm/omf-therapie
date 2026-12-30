declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Fire a GA4 event via the main-thread gtag shim.
 * Works from React islands — gtag is forwarded to the Partytown worker via dataLayer.
 * No-op outside browser or when gtag is not loaded.
 */
export function trackEvent(
  eventName: string,
  params?: Record<string, unknown>,
): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}
