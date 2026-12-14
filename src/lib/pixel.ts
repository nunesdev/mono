import { OFFER_PLANS, type DeviceType, type OfferPlanId } from './config';

export type CtaSource = 'header' | 'hero' | 'offer_card';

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
    __monoPixelInitialized?: boolean;
  }
}

const META_SCRIPT_SRC = 'https://connect.facebook.net/en_US/fbevents.js';
const DEDUPE_WINDOW_MS = 350;

let moduleInitialized = false;
const recentEventTimestamps = new Map<string, number>();

function getPixelId(): string {
  return (import.meta.env.VITE_META_PIXEL_ID ?? '').trim();
}

function logDev(message: string, payload?: unknown): void {
  if (import.meta.env.DEV) {
    if (payload !== undefined) {
      console.debug(`[Mono Pixel] ${message}`, payload);
    } else {
      console.debug(`[Mono Pixel] ${message}`);
    }
  }
}

function isDuplicateCall(signature: string): boolean {
  const now = Date.now();
  const previous = recentEventTimestamps.get(signature);
  if (previous !== undefined && now - previous < DEDUPE_WINDOW_MS) {
    return true;
  }
  recentEventTimestamps.set(signature, now);
  return false;
}

/**
 * Dynamically and idempotently initializes Meta Pixel (`fbevents.js`)
 * and fires `PageView` once on application entry.
 * Protected against duplicate execution under `React.StrictMode`.
 */
export function initPixel(): void {
  if (typeof window === 'undefined') {
    return;
  }

  if (moduleInitialized || window.__monoPixelInitialized) {
    return;
  }

  const pixelId = getPixelId();
  if (!pixelId) {
    moduleInitialized = true;
    window.__monoPixelInitialized = true;
    logDev('VITE_META_PIXEL_ID não configurado — operando em modo silencioso.');
    return;
  }

  moduleInitialized = true;
  window.__monoPixelInitialized = true;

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

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${META_SCRIPT_SRC}"]`
    );

    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = META_SCRIPT_SRC;
      const firstScript = document.getElementsByTagName('script')[0];
      if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        document.head.appendChild(script);
      }
    }
  }

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
  logDev('PageView', { pixelId });
}

/**
 * Fires purchase-intent events for the selected plan:
 * - Custom: `intent_single_1` (99.0 BRL) or `intent_kit_2` (188.1 BRL)
 * - Standard: `InitiateCheckout` with product metadata
 */
export function trackPlanIntent(plan: OfferPlanId): void {
  if (typeof window === 'undefined') {
    return;
  }

  const customEvent = plan === 'single_1' ? 'intent_single_1' : 'intent_kit_2';
  if (isDuplicateCall(customEvent)) {
    return;
  }

  const config = OFFER_PLANS[plan];
  const value = plan === 'single_1' ? 99.0 : 188.1;
  const numItems = plan === 'single_1' ? 1 : 2;

  const customParams = {
    plan,
    value,
    currency: 'BRL',
  };

  const checkoutParams = {
    content_name: config.title,
    content_ids: [config.contentId],
    content_type: 'product',
    num_items: numItems,
    currency: 'BRL',
    value,
  };

  logDev(customEvent, { custom: customParams, InitiateCheckout: checkoutParams });

  if (typeof window.fbq === 'function') {
    window.fbq('trackCustom', customEvent, customParams);
    window.fbq('track', 'InitiateCheckout', checkoutParams);
  }
}

/**
 * Fires waitlist conversion events ONLY after Supabase RPC resolves cleanly:
 * - Custom: `waitlist_submit_single_1` or `waitlist_submit_kit_2` with `plan` and `platform`
 * - Standard: `Lead` with `content_name`, `content_category: platform`, `content_ids`, `currency`, `value`
 */
export function trackWaitlistLead(plan: OfferPlanId, platform: DeviceType): void {
  if (typeof window === 'undefined') {
    return;
  }

  const customEvent =
    plan === 'single_1' ? 'waitlist_submit_single_1' : 'waitlist_submit_kit_2';

  if (isDuplicateCall(`${customEvent}:${platform}`)) {
    return;
  }

  const config = OFFER_PLANS[plan];
  const value = plan === 'single_1' ? 99.0 : 188.1;

  const customParams = {
    plan,
    platform,
    currency: 'BRL',
    value,
  };

  const leadParams = {
    content_name: config.title,
    content_category: platform,
    content_ids: [config.contentId],
    currency: 'BRL',
    value,
  };

  logDev(customEvent, { custom: customParams, Lead: leadParams });

  if (typeof window.fbq === 'function') {
    window.fbq('trackCustom', customEvent, customParams);
    window.fbq('track', 'Lead', leadParams);
  }
}
