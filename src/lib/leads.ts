import { OFFER_PLANS, SHIPPING_FROM_BRL, type DeviceType, type OfferPlanId } from './config';
import type { CtaSource } from './pixel';

export interface UtmParams {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
}

/**
 * TODO: Garantir que a tabela `mono_leads` no Supabase (ou webhook em VITE_LEAD_ENDPOINT)
 * aceite as colunas `plan` (text), `unit_price` (numeric), `shipping_from` (numeric)
 * e `device` (text: 'iphone' | 'android'), além de `contact`, `cta_source`, `price_shown`,
 * `created_at` e UTMs.
 */
export interface LeadPayload extends UtmParams {
  contact: string;
  plan: OfferPlanId;
  unit_price: number;
  shipping_from: number;
  device: DeviceType;
  cta_source: CtaSource;
  price_shown: number;
  created_at: string;
}

export interface SubmitLeadInput {
  contact: string;
  plan: OfferPlanId;
  device: DeviceType;
  ctaSource: CtaSource;
}

export type SubmitLeadResult =
  | { ok: true; payload: LeadPayload }
  | { ok: false; error: string };

const UTM_STORAGE_KEY = 'mono_utm_params_v1';

const EMPTY_UTMS: UtmParams = {
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
  utm_content: null,
};

function readUtmsFromUrl(): UtmParams {
  if (typeof window === 'undefined') {
    return { ...EMPTY_UTMS };
  }

  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get('utm_source')?.trim() || null,
    utm_medium: params.get('utm_medium')?.trim() || null,
    utm_campaign: params.get('utm_campaign')?.trim() || null,
    utm_content: params.get('utm_content')?.trim() || null,
  };
}

/**
 * Captures UTM parameters on initial landing and persists them in sessionStorage
 * so they remain available throughout the visit.
 */
export function captureInitialUtms(): UtmParams {
  const fromUrl = readUtmsFromUrl();
  const hasAnyInUrl = Object.values(fromUrl).some((value) => value !== null);

  if (typeof window === 'undefined') {
    return fromUrl;
  }

  try {
    if (hasAnyInUrl) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(fromUrl));
      return fromUrl;
    }

    const stored = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<UtmParams>;
      return {
        utm_source: parsed.utm_source ?? null,
        utm_medium: parsed.utm_medium ?? null,
        utm_campaign: parsed.utm_campaign ?? null,
        utm_content: parsed.utm_content ?? null,
      };
    }
  } catch {
    // Ignore sessionStorage restrictions (e.g. private browsing)
  }

  return fromUrl;
}

export function getUtmParams(): UtmParams {
  const fromUrl = readUtmsFromUrl();
  const hasAnyInUrl = Object.values(fromUrl).some((value) => value !== null);
  if (hasAnyInUrl) {
    return fromUrl;
  }
  return captureInitialUtms();
}

/**
 * Basic validation for Brazilian WhatsApp numbers or e-mail addresses.
 */
export function validateContact(rawContact: string): { valid: boolean; message?: string } {
  const value = rawContact.trim();
  if (!value) {
    return {
      valid: false,
      message: 'Informe seu WhatsApp ou e-mail para entrar na lista.',
    };
  }

  const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  const digitsOnly = value.replace(/\D/g, '');
  const looksLikePhone =
    digitsOnly.length >= 10 && digitsOnly.length <= 15 && !/[a-zA-Z]/.test(value);

  if (!looksLikeEmail && !looksLikePhone) {
    return {
      valid: false,
      message: 'Digite um WhatsApp com DDD (ex: 11 99999-9999) ou um e-mail válido.',
    };
  }

  return { valid: true };
}

interface ResolvedEndpoint {
  url: string;
  headers: Record<string, string>;
}

function resolveLeadEndpoint(): ResolvedEndpoint | null {
  const customEndpoint = (import.meta.env.VITE_LEAD_ENDPOINT ?? '').trim();
  if (customEndpoint) {
    return {
      url: customEndpoint,
      headers: {
        'Content-Type': 'application/json',
      },
    };
  }

  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
  const supabaseTable = (import.meta.env.VITE_SUPABASE_TABLE ?? 'mono_leads').trim() || 'mono_leads';

  if (supabaseUrl && supabaseAnonKey) {
    return {
      url: `${supabaseUrl}/rest/v1/${encodeURIComponent(supabaseTable)}`,
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Prefer: 'return=minimal',
      },
    };
  }

  return null;
}

export async function submitLead(input: SubmitLeadInput): Promise<SubmitLeadResult> {
  const utms = getUtmParams();
  const planConfig = OFFER_PLANS[input.plan];

  const payload: LeadPayload = {
    contact: input.contact.trim(),
    plan: input.plan,
    unit_price: planConfig.unitPrice,
    shipping_from: SHIPPING_FROM_BRL,
    device: input.device,
    cta_source: input.ctaSource,
    price_shown: planConfig.unitPrice,
    created_at: new Date().toISOString(),
    ...utms,
  };

  const endpoint = resolveLeadEndpoint();
  if (!endpoint) {
    console.error(
      '[Mono Leads] Endpoint de leads não configurado. Defina VITE_LEAD_ENDPOINT ou VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY no arquivo .env.',
      payload
    );
    return {
      ok: false,
      error: 'Não foi possível concluir seu cadastro agora. Tente novamente em instantes.',
    };
  }

  try {
    const response = await fetch(endpoint.url, {
      method: 'POST',
      headers: endpoint.headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        ok: false,
        error: 'Não foi possível concluir seu cadastro agora. Tente novamente em instantes.',
      };
    }

    return { ok: true, payload };
  } catch {
    return {
      ok: false,
      error: 'Erro de conexão ao enviar seu cadastro. Verifique sua internet e tente novamente.',
    };
  }
}
