export const PRICE_BRL = 99;
export const KIT_2_PRICE_BRL = 188.1;
export const SHIPPING_FROM_BRL = 23;

export type OfferPlanId = 'single_1' | 'kit_2';
export type DeviceType = 'iphone' | 'android';

export interface OfferPlanConfig {
  id: OfferPlanId;
  title: string;
  subtitle: string;
  unitPrice: number;
  formattedPrice: string;
  originalPriceFormatted?: string;
  perUnitFormatted?: string;
  badge?: string;
  shippingLine: string;
  summaryText: string;
  ctaLabel: string;
  contentId: 'mono_single_1' | 'mono_kit_2';
  features: readonly string[];
}

export const OFFER_PLANS: Record<OfferPlanId, OfferPlanConfig> = {
  single_1: {
    id: 'single_1',
    title: '1 Mono',
    subtitle: 'Para sua mesa ou cabeceira',
    unitPrice: PRICE_BRL,
    formattedPrice: 'R$\u00A099',
    shippingLine: '+ frete a partir de R$\u00A023 (todo o Brasil)',
    summaryText: '1 Mono — R$\u00A099 + frete a partir de R$\u00A023',
    ctaLabel: 'Entrar na lista — 1 Mono',
    contentId: 'mono_single_1',
    features: [
      '1 bloco Mono em madeira maciça (55 × 55 × 15 mm)',
      'App gratuito para iPhone ou Android — sem assinatura mensal',
      'Sem trava de conta: moradores da casa (iPhone ou Android) podem usar o mesmo bloco',
    ],
  },
  kit_2: {
    id: 'kit_2',
    title: 'Kit 2 Monos',
    subtitle: 'Casa + Trabalho ou Casal',
    unitPrice: KIT_2_PRICE_BRL,
    formattedPrice: 'R$\u00A0188,10',
    originalPriceFormatted: 'De R$\u00A0198',
    perUnitFormatted: 'R$\u00A094,05 / unidade',
    badge: '10% OFF na 2ª unidade',
    shippingLine: '+ frete único a partir de R$\u00A023 (mesmo envio)',
    summaryText: 'Kit 2 Monos — R$\u00A0188,10 + frete único a partir de R$\u00A023',
    ctaLabel: 'Entrar na lista — Kit 2 Monos',
    contentId: 'mono_kit_2',
    features: [
      '2 blocos Mono em madeira maciça (55 × 55 × 15 mm)',
      '10% de desconto na 2ª unidade no mesmo frete',
      'App gratuito para iPhone ou Android — sem assinatura mensal',
      'Ideal para dois ambientes ou duas pessoas (iPhone ou Android)',
    ],
  },
};
