import { OFFER_PLANS, type OfferPlanId } from '../lib/config';

interface OfferSectionProps {
  onSelectOffer: (plan: OfferPlanId, triggerEl?: HTMLElement | null) => void;
}

const PLAN_ORDER: readonly OfferPlanId[] = ['single_1', 'kit_2'];

export function OfferSection({ onSelectOffer }: OfferSectionProps) {
  return (
    <section
      id="ofertas"
      aria-labelledby="oferta-heading"
      className="border-t border-hairline bg-canvas py-16 md:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-[#7A5638]">
            INVESTIMENTO ÚNICO
          </p>
          <h2
            id="oferta-heading"
            className="mt-3 text-[1.625rem] font-medium leading-[1.18] tracking-tight text-ink sm:text-[2.125rem]"
          >
            Sem mensalidade. Você investe uma única vez.
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-ink-secondary sm:text-[16px]">
            Enquanto aplicativos de bloqueio cobram assinaturas anuais que você continua conseguindo
            burlar com um toque, no Mono você paga uma vez pelo objeto físico e usa o app
            gratuitamente.
          </p>
        </div>

        {/* 2 Cards side-by-side on desktop, stacked on mobile */}
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-5 sm:mt-12 md:grid-cols-2 md:gap-6">
          {PLAN_ORDER.map((planId) => {
            const plan = OFFER_PLANS[planId];
            const isKit = planId === 'kit_2';

            return (
              <article
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border bg-surface p-6 sm:p-8 ${
                  isKit ? 'border-[#7A5638]' : 'border-hairline-strong'
                }`}
              >
                <div>
                  {/* Card Header + Optional Discreet Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[20px] font-medium tracking-tight text-ink sm:text-[22px]">
                      {plan.title}
                    </h3>
                    {plan.badge && (
                      <span className="rounded-full border border-[#7A5638]/30 bg-[#7A5638]/[0.07] px-2.5 py-1 text-[11px] font-medium tracking-[0.02em] text-[#7A5638] lining-nums">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-[14px] text-ink-secondary">{plan.subtitle}</p>

                  {/* Pricing Block (strict lining-nums alignment) */}
                  <div className="mt-6">
                    {plan.originalPriceFormatted ? (
                      <p className="text-[13px] text-ink-muted line-through lining-nums">
                        {plan.originalPriceFormatted}
                      </p>
                    ) : (
                      <p className="hidden text-[13px] text-transparent select-none md:block" aria-hidden="true">
                        &nbsp;
                      </p>
                    )}

                    <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <span className="text-[2.25rem] font-medium leading-none tracking-tight text-ink lining-nums sm:text-[2.625rem]">
                        {plan.formattedPrice}
                      </span>
                      {plan.perUnitFormatted && (
                        <span className="text-[13px] text-ink-muted lining-nums">
                          {plan.perUnitFormatted}
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-[13px] leading-snug text-ink-secondary lining-nums">
                      {plan.shippingLine}
                    </p>
                  </div>

                  {/* Feature List */}
                  <ul className="mt-6 space-y-3 border-t border-hairline pt-6">
                    {plan.features.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[14px] leading-relaxed text-ink"
                      >
                        <svg
                          className={`mt-1 h-4 w-4 shrink-0 ${
                            isKit ? 'text-[#7A5638]' : 'text-ink'
                          }`}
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
                        <span className="lining-nums">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card CTA */}
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={(event) => onSelectOffer(plan.id, event.currentTarget)}
                    className={`w-full cursor-pointer rounded-full px-6 py-3.5 text-[15px] font-medium transition-colors active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                      isKit
                        ? 'bg-ink text-canvas hover:bg-ink/90'
                        : 'border border-ink bg-transparent text-ink hover:bg-ink hover:text-canvas'
                    }`}
                  >
                    {plan.ctaLabel}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Mandatory Discreet Notice Below the 2 Cards */}
        <p className="mx-auto mt-6 max-w-4xl text-center text-[12px] leading-relaxed text-ink-muted lining-nums sm:mt-7 sm:text-[13px]">
          Compatível com iPhone ou Android com NFC. Sem mensalidade. Envio via Correios Mini Envios
          a partir de R$&nbsp;23.
        </p>
      </div>
    </section>
  );
}
