import { PRICE_BRL } from './config';

export type CtaSource = 'header' | 'hero' | 'offer_card';
export type DeviceOS = 'iPhone' | 'Android';

interface FbqFunction {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: (...args: unknown[]) => void;
  loaded?: boolean;
  version?: string;
}

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
  }
}

let isInitialized = false;

function getPixelId(): string {
  return (import.meta.env.VITE_META_PIXEL_ID ?? '').trim();
}

/**
 * Loads the Meta Pixel script ONLY when VITE_META_PIXEL_ID is configured
 * and tracks the initial PageView event.
 */
export function initPixel(): void {
  if (typeof window === 'undefined' || isInitialized) {
    return;
  }

  const pixelId = getPixelId();
  if (!pixelId) {
    return;
  }

  isInitialized = true;

  if (!window.fbq) {
    const fbq: FbqFunction = function (...args: unknown[]) {
      if (fbq.callMethod) {
        fbq.callMethod(...args);
      } else {
        fbq.queue?.push(args);
      }
    };

    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];

    window.fbq = fbq;
    if (!window._fbq) {
      window._fbq = fbq;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    const firstScript = document.getElementsByTagName('script')[0];
    if (firstScript?.parentNode) {
      firstScript.parentNode.insertBefore(script, firstScript);
    } else {
      document.head.appendChild(script);
    }
  }

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
}

export function trackInitiateCheckout(ctaSource: CtaSource): void {
  if (typeof window === 'undefined' || !window.fbq) {
    return;
  }

  window.fbq('track', 'InitiateCheckout', {
    value: PRICE_BRL,
    currency: 'BRL',
    content_name: 'Mono Lote Piloto',
    cta_source: ctaSource,
  });
}

export function trackLead(deviceOs: DeviceOS): void {
  if (typeof window === 'undefined' || !window.fbq) {
    return;
  }

  window.fbq('track', 'Lead', {
    value: PRICE_BRL,
    currency: 'BRL',
    content_name: 'Mono Lote Piloto',
    device_os: deviceOs,
  });
}
