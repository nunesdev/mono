import { useEffect, useRef, useState, type ReactNode } from 'react';

export type LayerId = 'wood' | 'nfc' | 'spacer' | 'cork';

export interface ExplodedLayerSpec {
  id: LayerId;
  code: string;
  title: string;
  description: string;
  /**
   * Caminho padrão caso queira substituir o SVG por um PNG transparente em /public/layers/.
   */
  defaultPngPath: string;
}

export const EXPLODED_LAYERS: readonly ExplodedLayerSpec[] = [
  {
    id: 'wood',
    code: '01',
    title: 'Madeira Maciça',
    description: 'Freijó ou Imbuia (55 × 55 × 15 mm), acabamento fosco em óleo natural.',
    defaultPngPath: '/layers/wood.png',
  },
  {
    id: 'nfc',
    code: '02',
    title: 'Antena NFC Passiva',
    description: 'Bobina de cobre NTAG213. Zero bateria, zero Wi-Fi, zero recarga.',
    defaultPngPath: '/layers/nfc.png',
  },
  {
    id: 'spacer',
    code: '03',
    title: 'Espaçador Interno',
    description: 'Mantém a antena a 2 mm do topo para leitura rápida mesmo com capinha.',
    defaultPngPath: '/layers/spacer.png',
  },
  {
    id: 'cork',
    code: '04',
    title: 'Base em Cortiça Natural',
    description: 'Não risca a mesa, não escorrega e traz QR Code gravado para celulares sem NFC.',
    defaultPngPath: '/layers/cork.png',
  },
];

export interface ExplodedViewSectionProps {
  /**
   * Mapa opcional de PNGs transparentes para substituir cada camada SVG.
   * Exemplo:
   * {
   *   wood: '/layers/wood.png',
   *   nfc: '/layers/nfc.png',
   *   spacer: '/layers/spacer.png',
   *   cork: '/layers/cork.png',
   * }
   */
  layerImages?: Partial<Record<LayerId, string>>;
}

function OptionalLayerVisual({
  imageSrc,
  alt,
  fallback,
}: {
  imageSrc?: string;
  alt: string;
  fallback: ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  if (imageSrc && !failed) {
    return (
      <img
        src={imageSrc}
        alt={alt}
        onError={() => setFailed(true)}
        className="h-full w-full select-none object-contain"
        draggable={false}
      />
    );
  }

  return <>{fallback}</>;
}

/** Layer 01: Solid wood Freijo/Imbuia top shell (isometric) */
function WoodLayerSvg() {
  return (
    <svg viewBox="0 0 280 156" className="h-full w-full select-none" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="expWoodTop" x1="56" y1="22" x2="226" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BC936A" />
          <stop offset="55%" stopColor="#9E744C" />
          <stop offset="100%" stopColor="#885F3B" />
        </linearGradient>
        <linearGradient id="expWoodLeft" x1="42" y1="68" x2="140" y2="142" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#845C38" />
          <stop offset="100%" stopColor="#6D4829" />
        </linearGradient>
        <linearGradient id="expWoodRight" x1="140" y1="114" x2="238" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#724D2E" />
          <stop offset="100%" stopColor="#5B3B21" />
        </linearGradient>
      </defs>
      {/* Left face */}
      <path d="M44 68 L140 114 L140 140 L44 94 Z" fill="url(#expWoodLeft)" />
      {/* Right face */}
      <path d="M140 114 L236 68 L236 94 L140 140 Z" fill="url(#expWoodRight)" />
      {/* Top face */}
      <path d="M140 22 L236 68 L140 114 L44 68 Z" fill="url(#expWoodTop)" />
      {/* Wood grain lines */}
      <g stroke="#59391F" strokeOpacity="0.2" strokeWidth="1" strokeLinecap="round">
        <path d="M74 56 C106 49, 148 43, 184 48" />
        <path d="M60 67 C100 58, 158 51, 208 60" />
        <path d="M82 78 C118 70, 168 64, 218 72" />
        <path d="M104 90 C136 83, 170 79, 198 83" />
      </g>
      {/* Subtle chamfer highlight */}
      <path d="M44.5 68 L140 22.5 L235.5 68" stroke="#F7F5F0" strokeOpacity="0.34" strokeWidth="1" />
      {/* Discreet tap marker */}
      <ellipse cx="140" cy="68" rx="4" ry="2" fill="#5A3A20" fillOpacity="0.3" />
    </svg>
  );
}

/** Layer 02: Passive copper NTAG213 NFC antenna inlay (isometric) */
function NfcLayerSvg() {
  return (
    <svg viewBox="0 0 280 156" className="h-full w-full select-none" fill="none" aria-hidden="true">
      {/* Translucent PET inlay disc */}
      <ellipse
        cx="140"
        cy="78"
        rx="64"
        ry="31"
        fill="#FAF9F6"
        fillOpacity="0.72"
        stroke="#D8D1C6"
        strokeWidth="1"
      />
      {/* Concentric etched copper coil turns */}
      <ellipse cx="140" cy="78" rx="54" ry="26" stroke="#B66E3E" strokeWidth="2.1" />
      <ellipse cx="140" cy="78" rx="47" ry="22.5" stroke="#C57D4C" strokeWidth="1.9" />
      <ellipse cx="140" cy="78" rx="40" ry="19" stroke="#B66E3E" strokeWidth="1.8" />
      <ellipse cx="140" cy="78" rx="33" ry="15.5" stroke="#C57D4C" strokeWidth="1.6" />
      {/* Bridge trace & NTAG213 silicon die */}
      <path d="M140 52 L140 63" stroke="#9B582C" strokeWidth="2" strokeLinecap="round" />
      <rect
        x="133"
        y="74"
        width="14"
        height="8"
        rx="1.5"
        fill="#2C2A28"
        stroke="#B66E3E"
        strokeWidth="1"
      />
      <path d="M112 78 L133 78" stroke="#9B582C" strokeWidth="1.4" />
      <path d="M147 78 L168 78" stroke="#9B582C" strokeWidth="1.4" />
    </svg>
  );
}

/** Layer 03: Internal precision spacer keeping antenna 2mm from top */
function SpacerLayerSvg() {
  return (
    <svg viewBox="0 0 280 156" className="h-full w-full select-none" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="expSpacerTop" x1="60" y1="34" x2="220" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6E1D8" />
          <stop offset="100%" stopColor="#D6CFC4" />
        </linearGradient>
      </defs>
      {/* Left thickness */}
      <path d="M56 76 L140 116 L140 128 L56 88 Z" fill="#C9C1B5" />
      {/* Right thickness */}
      <path d="M140 116 L224 76 L224 88 L140 128 Z" fill="#B8AFA2" />
      {/* Top surface */}
      <path
        d="M140 36 L224 76 L140 116 L56 76 Z"
        fill="url(#expSpacerTop)"
        stroke="#C5BEB2"
        strokeWidth="0.9"
      />
      {/* Recessed inner seat for the NFC inlay */}
      <ellipse
        cx="140"
        cy="76"
        rx="44"
        ry="21"
        fill="#EFECE5"
        stroke="#BEB6A9"
        strokeWidth="1.1"
      />
      {/* Subtle 2mm calibration ticks */}
      <path d="M140 50 L140 55 M140 97 L140 102 M88 76 L96 76 M184 76 L192 76" stroke="#8C847A" strokeWidth="1" />
    </svg>
  );
}

/** Layer 04: Natural cork base with laser-etched QR code silhouette */
function CorkLayerSvg() {
  return (
    <svg viewBox="0 0 280 156" className="h-full w-full select-none" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="expCorkTop" x1="56" y1="32" x2="224" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CBB08E" />
          <stop offset="100%" stopColor="#B3946F" />
        </linearGradient>
      </defs>
      {/* Left edge */}
      <path d="M46 76 L140 121 L140 130 L46 85 Z" fill="#A68763" />
      {/* Right edge */}
      <path d="M140 121 L234 76 L234 85 L140 130 Z" fill="#927452" />
      {/* Top cork surface */}
      <path d="M140 31 L234 76 L140 121 L46 76 Z" fill="url(#expCorkTop)" />
      {/* Subtle natural cork speckles */}
      <g fill="#6E5133" fillOpacity="0.28">
        <circle cx="96" cy="72" r="1.4" />
        <circle cx="112" cy="61" r="1.1" />
        <circle cx="166" cy="59" r="1.3" />
        <circle cx="188" cy="75" r="1.5" />
        <circle cx="122" cy="95" r="1.2" />
        <circle cx="162" cy="93" r="1.4" />
        <circle cx="80" cy="78" r="1.1" />
        <circle cx="201" cy="77" r="1.1" />
      </g>
      {/* Discreet isometric QR code engraving */}
      <g
        transform="translate(140 76) scale(1 0.48) rotate(45) translate(-16 -16)"
        stroke="#573E26"
        strokeOpacity="0.62"
        strokeWidth="1.5"
      >
        <rect x="2" y="2" width="9" height="9" />
        <rect x="21" y="2" width="9" height="9" />
        <rect x="2" y="21" width="9" height="9" />
        <rect x="5" y="5" width="3" height="3" fill="#573E26" fillOpacity="0.62" stroke="none" />
        <rect x="24" y="5" width="3" height="3" fill="#573E26" fillOpacity="0.62" stroke="none" />
        <rect x="5" y="24" width="3" height="3" fill="#573E26" fillOpacity="0.62" stroke="none" />
        <path d="M15 4 H17 M15 10 H18 M14 15 H22 M15 21 H19 M23 18 V27 M28 21 V29" />
      </g>
    </svg>
  );
}

function getFallbackSvg(id: LayerId): ReactNode {
  switch (id) {
    case 'wood':
      return <WoodLayerSvg />;
    case 'nfc':
      return <NfcLayerSvg />;
    case 'spacer':
      return <SpacerLayerSvg />;
    case 'cork':
      return <CorkLayerSvg />;
  }
}

export function ExplodedViewSection({ layerImages }: ExplodedViewSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [activeLayerIndex, setActiveLayerIndex] = useState<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) {
      return;
    }

    if (prefersReducedMotion) {
      stageEl.style.setProperty('--explode', '1');
      stageEl.style.setProperty('--inner-reveal', '1');
      setActiveLayerIndex(3);
      return;
    }

    let rafId: number | null = null;
    let lastActiveIndex = -1;

    const updateProgress = () => {
      rafId = null;
      const sectionEl = sectionRef.current;
      const targetEl = stageRef.current;
      if (!sectionEl || !targetEl) {
        return;
      }

      const rect = sectionEl.getBoundingClientRect();
      const scrollableDistance = Math.max(rect.height - window.innerHeight, 1);
      const rawProgress = Math.min(Math.max(-rect.top / scrollableDistance, 0), 1);

      // Cubic ease-out for smooth physical deceleration
      const eased = 1 - Math.pow(1 - rawProgress, 3);
      // Inner layers (NFC + Spacer) emerge smoothly once the top wood shell begins lifting
      const innerReveal = Math.min(Math.max((eased - 0.05) / 0.25, 0), 1);

      targetEl.style.setProperty('--explode', eased.toFixed(4));
      targetEl.style.setProperty('--inner-reveal', innerReveal.toFixed(4));

      const nextActiveIndex = Math.min(3, Math.floor(rawProgress * 4));
      if (nextActiveIndex !== lastActiveIndex) {
        lastActiveIndex = nextActiveIndex;
        setActiveLayerIndex(nextActiveIndex);
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [prefersReducedMotion]);

  const woodY = 'calc(var(--explode, 0) * var(--spread, 1) * -78px)';
  const nfcY = 'calc(var(--explode, 0) * var(--spread, 1) * -24px)';
  const spacerY = 'calc(var(--explode, 0) * var(--spread, 1) * 26px)';
  const corkY = 'calc(12px + var(--explode, 0) * var(--spread, 1) * 70px)';

  return (
    <section
      ref={sectionRef}
      aria-labelledby="exploded-view-heading"
      className={`border-t border-hairline bg-canvas ${
        prefersReducedMotion ? 'py-16 sm:py-24' : 'relative h-[220vh]'
      }`}
    >
      <div
        ref={stageRef}
        className={
          prefersReducedMotion
            ? ''
            : 'sticky top-0 flex min-h-screen items-center py-6 sm:py-16'
        }
        style={
          {
            '--explode': prefersReducedMotion ? '1' : '0',
            '--inner-reveal': prefersReducedMotion ? '1' : '0',
          } as React.CSSProperties
        }
      >
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          {/* Framing Copy */}
          <div className="max-w-xl">
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              Sem bateria. Sem LED. Sem Wi-Fi.
            </p>
            <h2
              id="exploded-view-heading"
              className="mt-2 text-[1.5rem] font-medium leading-[1.18] tracking-tight text-ink sm:mt-2.5 sm:text-[2.125rem]"
            >
              Feito para ficar na sua mesa, não escondido.
            </h2>
          </div>

          {/* Exploded Stack + Spec List */}
          <div className="mt-5 grid grid-cols-1 items-center gap-5 sm:mt-12 sm:gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Isometric Visual Stage */}
            <div className="lg:col-span-6">
              <div className="relative flex h-[248px] w-full items-center justify-center rounded-2xl border border-hairline bg-well [--spread:0.68] sm:h-[380px] sm:[--spread:1]">
                {/* Ambient desk shadow that softens as layers lift */}
                <div
                  className="pointer-events-none absolute h-12 w-40 rounded-full bg-ink/10 blur-xl sm:h-14 sm:w-44"
                  style={{
                    transform:
                      'translate3d(0, calc(38px + var(--explode, 0) * var(--spread, 1) * 42px), 0) scale(calc(1 - var(--explode, 0) * 0.14))',
                    opacity: 'calc(0.9 - var(--explode, 0) * 0.35)',
                  }}
                />

                {/* Isometric 4-Layer Stack */}
                <div
                  className="relative h-[122px] w-[218px] sm:h-[156px] sm:w-[280px]"
                  role="img"
                  aria-label="Vista explodida das quatro camadas internas do bloco Mono: madeira maciça, antena NFC passiva, espaçador interno e base em cortiça natural"
                >
                  {/* 04 — Base em Cortiça Natural (bottom-most) */}
                  <div
                    className="absolute inset-0 will-change-transform"
                    style={{
                      zIndex: 1,
                      transform: `translate3d(0, ${corkY}, 0)`,
                    }}
                  >
                    <OptionalLayerVisual
                      imageSrc={layerImages?.cork}
                      alt="Base em cortiça natural do Mono"
                      fallback={getFallbackSvg('cork')}
                    />
                  </div>

                  {/* 03 — Espaçador Interno */}
                  <div
                    className="absolute inset-0 will-change-transform"
                    style={{
                      zIndex: 2,
                      transform: `translate3d(0, ${spacerY}, 0)`,
                      opacity: 'var(--inner-reveal, 0)',
                    }}
                  >
                    <OptionalLayerVisual
                      imageSrc={layerImages?.spacer}
                      alt="Espaçador interno de 2 mm do Mono"
                      fallback={getFallbackSvg('spacer')}
                    />
                  </div>

                  {/* 02 — Antena NFC Passiva */}
                  <div
                    className="absolute inset-0 will-change-transform"
                    style={{
                      zIndex: 3,
                      transform: `translate3d(0, ${nfcY}, 0)`,
                      opacity: 'var(--inner-reveal, 0)',
                    }}
                  >
                    <OptionalLayerVisual
                      imageSrc={layerImages?.nfc}
                      alt="Antena NFC passiva NTAG213 em cobre"
                      fallback={getFallbackSvg('nfc')}
                    />
                  </div>

                  {/* 01 — Madeira Maciça (top-most) */}
                  <div
                    className="absolute inset-0 will-change-transform"
                    style={{
                      zIndex: 4,
                      transform: `translate3d(0, ${woodY}, 0)`,
                    }}
                  >
                    <OptionalLayerVisual
                      imageSrc={layerImages?.wood}
                      alt="Bloco superior em madeira maciça Freijó ou Imbuia"
                      fallback={getFallbackSvg('wood')}
                    />
                  </div>
                </div>

                {/* Discreet scroll hint when collapsed */}
                {!prefersReducedMotion && (
                  <p
                    className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] tracking-[0.06em] text-ink-muted"
                    style={{
                      opacity: 'calc(1 - var(--explode, 0) * 3)',
                    }}
                  >
                    Role para ver as camadas internas
                  </p>
                )}
              </div>
            </div>

            {/* 4 Layer Callouts */}
            <div className="lg:col-span-6">
              <ol className="divide-y divide-hairline border-y border-hairline">
                {EXPLODED_LAYERS.map((layer, index) => {
                  const isHighlighted = prefersReducedMotion || index <= activeLayerIndex;
                  return (
                    <li
                      key={layer.id}
                      className={`py-2.5 transition-opacity duration-300 sm:py-4 ${
                        isHighlighted ? 'opacity-100' : 'opacity-45'
                      }`}
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="text-[12px] font-medium tabular-nums tracking-[0.08em] text-ink-muted">
                          {layer.code}
                        </span>
                        <div>
                          <h3 className="text-[15px] font-medium tracking-tight text-ink sm:text-[16px]">
                            {layer.title}
                          </h3>
                          <p className="mt-0.5 text-[13px] leading-[1.55] text-ink-secondary sm:text-[14px]">
                            {layer.description}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
