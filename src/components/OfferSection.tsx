import { PRICE_BRL } from '../lib/config';
import type { CtaSource } from '../lib/pixel';

interface OfferSectionProps {
  onOpenModal: (source: CtaSource, triggerEl?: HTMLElement | null) => void;
}

const OFFER_ITEMS: readonly string[] = [
  '1 bloco Mono em madeira maciça com acabamento à mão',
  'App incluso (iOS e Android), sem assinatura mensal',
  'Leitura instantânea por aproximação (NFC), sem bateria nem Wi-Fi',
  'Desbloqueio de emergência para imprevistos fora de casa',
];

export function OfferSection({ onOpenModal }: OfferSectionProps) {
  return (
    <section
      id="oferta"
      aria-labelledby="oferta-heading"
      className="border-t border-hairline bg-canvas py-16 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-xl rounded-2xl border border-hairline-strong bg-surface p-7 sm:p-10">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            Pré-venda
          </p>

          <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2
              id="oferta-heading"
              className="text-[2.5rem] font-medium leading-none tracking-tight text-ink sm:text-[3rem]"
            >
              R$ {PRICE_BRL}
            </h2>
            <span className="text-[14px] text-ink-muted">+ frete calculado no envio</span>
          </div>

          <p className="mt-2 text-[13px] text-ink-secondary">
            Pagamento único.
          </p>

          <ul className="mt-7 space-y-3.5 border-t border-hairline pt-6">
            {OFFER_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[14px] leading-relaxed text-ink sm:text-[15px]">
                <svg
                  className="mt-1 h-4 w-4 shrink-0 text-ink"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3.5 8.5 L6.5 11.5 L12.5 5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <button
              type="button"
              onClick={(event) => onOpenModal('offer_card', event.currentTarget)}
              className="w-full cursor-pointer rounded-full bg-ink px-6 py-3.5 text-[15px] font-medium text-canvas transition-colors hover:bg-ink/90 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Garantir o meu por R$ {PRICE_BRL}
            </button>

            <p className="mt-3.5 text-center text-[12px] leading-relaxed text-ink-muted sm:text-[13px]">
              Nenhuma cobrança hoje. Você só paga quando estiver pronto para envio.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
