import { getSupabaseClient, SupabaseConfigError } from './supabase';

export type WaitlistPlan = 'single_1' | 'kit_2';
export type WaitlistPlatform = 'iphone' | 'android';

export interface AttributionParams {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  referrer: string | null;
}

export interface SubmitWaitlistLeadInput {
  plan: WaitlistPlan;
  platform: WaitlistPlatform;
  email: string;
  name?: string;
  whatsapp?: string;
}

export type WaitlistErrorCode =
  | 'invalid_email'
  | 'invalid_plan'
  | 'invalid_platform'
  | 'missing_env'
  | 'network_error'
  | 'unknown_error';

export class WaitlistError extends Error {
  readonly code: WaitlistErrorCode;

  constructor(code: WaitlistErrorCode, message: string) {
    super(message);
    this.name = 'WaitlistError';
    this.code = code;
  }
}

const ATTRIBUTION_STORAGE_KEY = 'mono_waitlist_attribution_v1';

const VALID_PLANS = new Set<WaitlistPlan>(['single_1', 'kit_2']);
const VALID_PLATFORMS = new Set<WaitlistPlatform>(['iphone', 'android']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const EMPTY_ATTRIBUTION: AttributionParams = {
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
  utm_content: null,
  utm_term: null,
  referrer: null,
};

function normalizeOptionalString(value?: string | null): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
}

function readUrlUtms(): Omit<AttributionParams, 'referrer'> {
  if (typeof window === 'undefined') {
    return {
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
      utm_content: null,
      utm_term: null,
    };
  }

  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: normalizeOptionalString(params.get('utm_source')),
    utm_medium: normalizeOptionalString(params.get('utm_medium')),
    utm_campaign: normalizeOptionalString(params.get('utm_campaign')),
    utm_content: normalizeOptionalString(params.get('utm_content')),
    utm_term: normalizeOptionalString(params.get('utm_term')),
  };
}

function readStoredAttribution(): AttributionParams | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<AttributionParams>;
    return {
      utm_source: normalizeOptionalString(parsed.utm_source),
      utm_medium: normalizeOptionalString(parsed.utm_medium),
      utm_campaign: normalizeOptionalString(parsed.utm_campaign),
      utm_content: normalizeOptionalString(parsed.utm_content),
      utm_term: normalizeOptionalString(parsed.utm_term),
      referrer: normalizeOptionalString(parsed.referrer),
    };
  } catch {
    return null;
  }
}

function persistAttribution(data: AttributionParams): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore sessionStorage restrictions (e.g. private browsing)
  }
}

/**
 * Captures UTMs (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`)
 * and `document.referrer` into `sessionStorage`.
 * Preserves first-touch values across the session, overwriting UTMs if the current URL
 * brings new UTM parameters.
 */
export function captureAttribution(): AttributionParams {
  if (typeof window === 'undefined') {
    return { ...EMPTY_ATTRIBUTION };
  }

  const stored = readStoredAttribution();
  const urlUtms = readUrlUtms();
  const hasNewUtms = Object.values(urlUtms).some((value) => value !== null);
  const currentReferrer = normalizeOptionalString(document.referrer);

  if (stored) {
    if (hasNewUtms) {
      const updated: AttributionParams = {
        ...urlUtms,
        referrer: stored.referrer ?? currentReferrer,
      };
      persistAttribution(updated);
      return updated;
    }
    return stored;
  }

  const initial: AttributionParams = {
    ...urlUtms,
    referrer: currentReferrer,
  };
  persistAttribution(initial);
  return initial;
}

export function getAttribution(): AttributionParams {
  return captureAttribution();
}

export function isValidEmail(rawEmail: string): boolean {
  return EMAIL_REGEX.test(rawEmail.trim());
}

function mapWaitlistError(err: unknown): WaitlistError {
  if (err instanceof WaitlistError) {
    return err;
  }

  if (err instanceof SupabaseConfigError) {
    if (import.meta.env.DEV) {
      console.error('[Mono Waitlist]', err.message);
    }
    return new WaitlistError(
      'missing_env',
      'Cadastro temporariamente indisponível. Tente novamente em instantes.'
    );
  }

  const rawMessage =
    typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message?: unknown }).message ?? '')
      : typeof err === 'string'
        ? err
        : '';

  const lower = rawMessage.toLowerCase();

  if (lower.includes('invalid_email')) {
    return new WaitlistError('invalid_email', 'Informe um e-mail válido para entrar na lista.');
  }

  if (lower.includes('invalid_plan')) {
    return new WaitlistError('invalid_plan', 'Selecione uma opção de oferta válida.');
  }

  if (lower.includes('invalid_platform')) {
    return new WaitlistError(
      'invalid_platform',
      'Selecione se você usa iPhone ou Android para continuar.'
    );
  }

  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network request failed') ||
    lower.includes('load failed')
  ) {
    return new WaitlistError(
      'network_error',
      'Sem conexão no momento. Verifique sua internet e tente novamente.'
    );
  }

  return new WaitlistError(
    'unknown_error',
    'Não foi possível concluir seu cadastro agora. Tente novamente em instantes.'
  );
}

/**
 * Validates input locally and invokes the Supabase RPC `submit_waitlist_lead`.
 * Throws a `WaitlistError` with a short, user-friendly Portuguese message on failure.
 */
export async function submitWaitlistLead(input: SubmitWaitlistLeadInput): Promise<void> {
  const email = input.email.trim().toLowerCase();

  if (!isValidEmail(email)) {
    throw new WaitlistError('invalid_email', 'Informe um e-mail válido para entrar na lista.');
  }

  if (!VALID_PLANS.has(input.plan)) {
    throw new WaitlistError('invalid_plan', 'Selecione uma opção de oferta válida.');
  }

  if (!VALID_PLATFORMS.has(input.platform)) {
    throw new WaitlistError(
      'invalid_platform',
      'Selecione se você usa iPhone ou Android para continuar.'
    );
  }

  const attribution = getAttribution();

  try {
    const supabase = getSupabaseClient();

    const { error } = await supabase.rpc('submit_waitlist_lead', {
      p_email: email,
      p_plan: input.plan,
      p_platform: input.platform,
      p_name: normalizeOptionalString(input.name),
      p_whatsapp: normalizeOptionalString(input.whatsapp),
      p_utm_source: attribution.utm_source,
      p_utm_medium: attribution.utm_medium,
      p_utm_campaign: attribution.utm_campaign,
      p_utm_content: attribution.utm_content,
      p_utm_term: attribution.utm_term,
      p_referrer: attribution.referrer,
    });

    if (error) {
      throw mapWaitlistError(error);
    }
  } catch (err) {
    throw mapWaitlistError(err);
  }
}
