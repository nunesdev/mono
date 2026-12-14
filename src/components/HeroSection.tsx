import { useState } from 'react';
import { PRICE_BRL } from '../lib/config';
import type { CtaSource } from '../lib/pixel';

interface HeroSectionProps {
  onOpenModal: (source: CtaSource, triggerEl?: HTMLElement | null) => void;
}

export function HeroSection({ onOpenModal }: HeroSectionProps) {
  const [imgSrc, setImgSrc] = useState('/hero-mono.webp');
  const [imgFailed, setImgFailed] = useState(false);

  function handleImageError() {
    if (imgSrc === '/hero-mono.webp') {
      setImgSrc('/hero-mono.jpg');
      return;
    }
    setImgFailed(true);
  }

  return (
    <section className="mx-auto max-w-5xl px-5 pb-12 pt-5 sm:px-8 sm:pb-20 sm:pt-8 lg:pb-24 lg:pt-10">
      <div className="relative w-full overflow-hidden rounded-2xl border border-hairline bg-[#161412] md:h-[560px] lg:h-[600px]">
        {/* Media Container: stacked on top for mobile (< md), full-bleed inside card for desktop (md+) */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1D1916] md:absolute md:inset-0 md:aspect-auto md:h-full">
          {!imgFailed && (
            <img
              src={imgSrc}
              alt="Bloco de madeira Mono ao lado de um smartphone sobre mesa de madeira"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              onError={handleImageError}
              className="h-full w-full object-cover object-[42%_30%] md:object-top"
            />
          )}

          {/* Mobile: soft transition from photo into continuous dark text block */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 md:hidden"
            style={{
              background:
                'linear-gradient(to top, #161412 0%, rgba(22, 20, 18, 0.58) 55%, rgba(22, 20, 18, 0) 100%)',
            }}
          />

          {/* Desktop: bottom-to-mid dark gradient preserving upper product lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden md:block"
            style={{
              background:
                'linear-gradient(to top, rgba(18, 15, 13, 0.92) 0%, rgba(18, 15, 13, 0.76) 36%, rgba(18, 15, 13, 0.24) 60%, rgba(18, 15, 13, 0) 78%)',
            }}
          />
        </div>

        {/* Real HTML Copy & CTA: continuous dark block below photo on mobile, anchored at base on md+ */}
        <div className="relative z-10 bg-[#161412] px-5 pb-8 pt-6 text-center md:flex md:h-full md:flex-col md:items-center md:justify-end md:bg-transparent md:px-10 md:pb-9 md:pt-12 lg:pb-10">
          <div className="mx-auto max-w-2xl">
            <h1 className="text-[1.75rem] font-medium leading-[1.12] tracking-tight text-canvas sm:text-[2.125rem] md:text-[2.5rem] lg:text-[2.75rem]">
              Deixe a distração em outro cômodo.
            </h1>

            <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-[1.6] text-canvas/80 sm:text-[15.5px] md:mt-2.5 md:text-[16px]">
              Um bloco de madeira maciça que trava redes sociais e aplicativos escolhidos no seu
              iPhone ou Android com NFC por aproximação. Só destrava quando você levantar e
              encostar de novo.
            </p>

            <div className="mt-6 md:mt-5">
              <button
                type="button"
                onClick={(event) => onOpenModal('hero', event.currentTarget)}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-canvas px-7 py-3.5 text-[15px] font-medium text-ink lining-nums transition-colors hover:bg-canvas/90 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-canvas sm:w-auto"
              >
                Garantir o meu — R$&nbsp;{PRICE_BRL}
              </button>

              <p className="mt-3 text-[12px] text-canvas/65 sm:text-[13px]">
                Pagamento único • Sem mensalidade • iPhone ou Android com NFC
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
