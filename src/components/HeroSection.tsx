import { useState } from 'react';
import { PRICE_BRL } from '../lib/config';
import type { CtaSource } from '../lib/pixel';

interface HeroSectionProps {
  onOpenModal: (source: CtaSource, triggerEl?: HTMLElement | null) => void;
}

function HeroVisualFallback() {
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-well px-6 py-8"
      aria-label="Ilustração arquitetônica do bloco Mono em madeira maciça 55 por 55 por 15 milímetros"
      role="img"
    >
      {/* Soft studio daylight wash */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 30% 24%, rgba(255,253,248,0.75) 0%, rgba(239,236,229,0) 62%)',
        }}
      />

      {/* Minimalist isometric wood block studio study */}
      <svg
        viewBox="0 0 420 280"
        className="relative z-10 w-full max-w-[320px] select-none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="heroWoodTop" x1="120" y1="68" x2="298" y2="165" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B88E65" />
            <stop offset="55%" stopColor="#9E744C" />
            <stop offset="100%" stopColor="#8C633D" />
          </linearGradient>
          <linearGradient id="heroWoodLeft" x1="112" y1="120" x2="210" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#825A37" />
            <stop offset="100%" stopColor="#6D492B" />
          </linearGradient>
          <linearGradient id="heroWoodRight" x1="210" y1="168" x2="308" y2="152" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#724D2E" />
            <stop offset="100%" stopColor="#5C3C22" />
          </linearGradient>
          <linearGradient id="heroCorkLeft" x1="114" y1="158" x2="210" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B79873" />
            <stop offset="100%" stopColor="#9F805C" />
          </linearGradient>
          <linearGradient id="heroCorkRight" x1="210" y1="196" x2="306" y2="162" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9A7C59" />
            <stop offset="100%" stopColor="#846747" />
          </linearGradient>
          <filter id="deskShadow" x="55" y="128" width="315" height="120" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="11" />
          </filter>
        </defs>

        {/* Soft architectural desk shadow */}
        <path
          d="M212 146 L316 184 L214 232 L114 185 Z"
          fill="#1A1A1A"
          fillOpacity="0.11"
          filter="url(#deskShadow)"
        />

        {/* Thin natural cork base (2mm visual edge) */}
        <path
          d="M114 156 L210 202 L210 209 L114 163 Z"
          fill="url(#heroCorkLeft)"
        />
        <path
          d="M210 202 L306 156 L306 163 L210 209 Z"
          fill="url(#heroCorkRight)"
        />

        {/* Solid wood left bevel */}
        <path
          d="M112 123 L210 170 L210 202 L112 155 Z"
          fill="url(#heroWoodLeft)"
        />

        {/* Solid wood right bevel */}
        <path
          d="M210 170 L308 123 L308 155 L210 202 Z"
          fill="url(#heroWoodRight)"
        />

        {/* Solid wood top face */}
        <path
          d="M210 76 L308 123 L210 170 L112 123 Z"
          fill="url(#heroWoodTop)"
        />

        {/* Subtle organic solid wood grain lines */}
        <g stroke="#5F3E23" strokeOpacity="0.18" strokeWidth="1.1" strokeLinecap="round">
          <path d="M142 110 C172 104, 214 96, 250 102" />
          <path d="M128 121 C166 113, 224 105, 276 114" />
          <path d="M148 133 C186 124, 236 118, 290 126" />
          <path d="M170 145 C204 137, 240 133, 270 138" />
          <path d="M190 156 C214 151, 232 149, 250 151" />
        </g>

        {/* Crisp top chamfer highlight */}
        <path
          d="M112.5 123 L210 76.5 L307.5 123"
          stroke="#F7F5F0"
          strokeOpacity="0.32"
          strokeWidth="1"
        />

        {/* Discreet blind-debossed center dot (NFC tap point) */}
        <ellipse
          cx="210"
          cy="123"
          rx="4.5"
          ry="2.3"
          fill="#5A3A20"
          fillOpacity="0.28"
        />
      </svg>

      {/* Architectural spec caption */}
      <div className="relative z-10 mt-2 flex w-full items-center justify-between border-t border-hairline-strong/70 pt-3 text-[11px] tracking-[0.06em] text-ink-muted">
        <span className="uppercase">Madeira maciça • NFC passivo</span>
        <span className="tabular-nums">55 × 55 × 15 mm</span>
      </div>
    </div>
  );
}

export function HeroSection({ onOpenModal }: HeroSectionProps) {
  const [imageState, setImageState] = useState<'loading' | 'loaded' | 'error'>('loading');

  return (
    <section className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-8 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-20">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Copy + Primary CTA */}
        <div className="lg:col-span-6">
          <h1 className="text-[2rem] font-medium leading-[1.12] tracking-tight text-ink sm:text-[2.75rem] sm:leading-[1.08] lg:text-[3rem]">
            Deixe a distração em outro cômodo.
          </h1>

          <p className="mt-4 text-[15px] leading-[1.65] text-ink-secondary sm:mt-5 sm:text-[17px]">
            Um bloco de madeira maciça que trava redes sociais e aplicativos escolhidos no seu
            iPhone ou Android por aproximação. Só destrava quando você levantar e encostar de novo.
          </p>

          <div className="mt-7 sm:mt-8">
            <button
              type="button"
              onClick={(event) => onOpenModal('hero', event.currentTarget)}
              className="w-full cursor-pointer rounded-full bg-ink px-7 py-3.5 text-[15px] font-medium text-canvas transition-colors hover:bg-ink/90 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto"
            >
              Garantir o meu — R$ {PRICE_BRL}
            </button>

            <p className="mt-3 text-center text-[12px] text-ink-muted sm:text-left sm:text-[13px]">
              Pagamento único • Sem mensalidade • iOS e Android
            </p>
          </div>
        </div>

        {/* Visual Container */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-hairline bg-well">
            {imageState !== 'loaded' && <HeroVisualFallback />}

            {imageState !== 'error' && (
              <img
                src="/hero-mono.jpg"
                alt="Bloco Mono em madeira maciça sobre uma mesa minimalista"
                onLoad={() => setImageState('loaded')}
                onError={() => setImageState('error')}
                className={`absolute inset-0 h-full w-full rounded-2xl object-cover transition-opacity duration-300 ${
                  imageState === 'loaded' ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
