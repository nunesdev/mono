import { OFFER_PLANS, type DeviceType, type OfferPlanId } from './config';
import type { CtaSource } from './pixel';

type GtagFunction = (...args: unknown[]) => void;
type PlausibleFunction = (
  eventName: string,
  options?: { props?: Record<string, string | number | boolean> }
) => void;

declare global {
  interface Window {
    gtag?: GtagFunction;
    plausible?: PlausibleFunction;
  }
}

const DEDUPE_WINDOW_MS = 400;
const recentEventTimestamps = new Map<string, number>();

function isDuplicateEvent(signature: string): boolean {
  const now = Date.now();
  const lastFired = recentEventTimestamps.get(signature);
  if (lastFired !== undefined && now - lastFired < DEDUPE_WINDOW_MS) {
    return true;
  }
  recentEventTimestamps.set(signature, now);
  return false;
}

function logDevEvent(eventName: string, payload: Record<string, unknown>): void {
  if (import.meta.env.DEV) {
    console.debug(`[Mono Analytics] ${eventName}`, payload);
  }
}

function dispatchGtag(eventName: string, params: Record<string, unknown>): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

function dispatchPlausible(
  eventName: string,
  props: Record<string, string | number | boolean>
): void {
  if (typeof window !== 'undefined' && typeof window.plausible === 'function') {
    window.plausible(eventName, { props });
  }
}

function dispatchMetaCustom(eventName: string, params: Record<string, unknown>): void {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq('trackCustom', eventName, params);
  }
}

function dispatchMetaStandard(eventName: string, params: Record<string, unknown>): void {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq('track', eventName, params);
  }
}

/**
 * Fires purchase-intent events separated by offer plan:
 * - single_1 -> intent_single_1 + Meta InitiateCheckout (value: 99, content_ids: ['mono_single_1'])
 * - kit_2    -> intent_kit_2    + Meta InitiateCheckout (value: 188.1, content_ids: ['mono_kit_2'])
 */
export function trackOfferIntent(plan: OfferPlanId, ctaSource: CtaSource): void {
  const config = OFFER_PLANS[plan];
  const eventName = plan === 'single_1' ? 'intent_single_1' : 'intent_kit_2';

  if (isDuplicateEvent(`${eventName}:${ctaSource}`)) {
    return;
  }

  const metaParams = {
    value: config.unitPrice,
    currency: 'BRL',
    content_ids: [config.contentId],
    cta_source: ctaSource,
  };

  logDevEvent(eventName, { ...metaParams, standard_meta_event: 'InitiateCheckout' });

  dispatchGtag(eventName, {
    currency: 'BRL',
    value: config.unitPrice,
    cta_source: ctaSource,
    items: [
      {
        item_id: config.contentId,
        item_name: config.title,
        price: config.unitPrice,
        quantity: 1,
      },
    ],
  });

  dispatchPlausible(eventName, {
    plan,
    value: config.unitPrice,
    cta_source: ctaSource,
  });

  dispatchMetaCustom(eventName, metaParams);
  dispatchMetaStandard('InitiateCheckout', metaParams);
}

/**
 * Fires waitlist conversion events separated by offer plan (call ONLY after HTTP 2xx):
 * - single_1 -> waitlist_submit_single_1 + Meta Lead (value: 99, content_name: 'mono_single_1', content_category: device)
 * - kit_2    -> waitlist_submit_kit_2    + Meta Lead (value: 188.1, content_name: 'mono_kit_2', content_category: device)
 */
export function trackWaitlistSubmit(plan: OfferPlanId, device: DeviceType): void {
  const config = OFFER_PLANS[plan];
  const eventName =
    plan === 'single_1' ? 'waitlist_submit_single_1' : 'waitlist_submit_kit_2';

  if (isDuplicateEvent(`${eventName}:${device}`)) {
    return;
  }

  const metaLeadParams = {
    value: config.unitPrice,
    currency: 'BRL',
    content_name: config.contentId,
    content_category: device,
  };

  const customParams = {
    value: config.unitPrice,
    currency: 'BRL',
    content_name: config.contentId,
    device,
  };

  logDevEvent(eventName, { ...customParams, standard_meta_event: 'Lead', meta_lead: metaLeadParams });

  dispatchGtag(eventName, {
    currency: 'BRL',
    value: config.unitPrice,
    content_name: config.contentId,
    plan,
    device,
  });

  dispatchPlausible(eventName, {
    plan,
    value: config.unitPrice,
    device,
  });

  dispatchMetaCustom(eventName, customParams);
  dispatchMetaStandard('Lead', metaLeadParams);
}

/**
 * Fires when a visitor switches between plans inside the waitlist form.
 */
export function trackWaitlistPlanSwitch(from: OfferPlanId, to: OfferPlanId): void {
  if (from === to) {
    return;
  }

  const eventName = 'waitlist_plan_switch';
  if (isDuplicateEvent(`${eventName}:${from}->${to}`)) {
    return;
  }

  const params = { from, to };

  logDevEvent(eventName, params);
  dispatchGtag(eventName, params);
  dispatchPlausible(eventName, params);
  dispatchMetaCustom(eventName, params);
}
