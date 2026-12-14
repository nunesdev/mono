import { useEffect, useRef, useState } from 'react';

interface DetailMediaItem {
  id: string;
  code: string;
  title: string;
  description: string;
  src: string;
  alt: string;
}

const DETAIL_ITEMS: readonly DetailMediaItem[] = [
  {
    id: 'madeira',
    code: '01',
    title: 'Madeira Maciça',
    description:
      'Madeira maciça brasileira (55 × 55 × 15 mm), acabamento fosco em óleo natural.',
    src: '/details/01-madeira.jpg',
    alt: 'Detalhe da madeira maciça brasileira do bloco Mono com acabamento fosco em óleo natural',
  },
  {
    id: 'nfc',
    code: '02',
    title: 'Toque NFC Passivo',
    description:
      'Leitura instantânea por aproximação, mesmo com capinha. Zero bateria, zero Wi-Fi, zero recarga.',
    src: '/details/02-nfc.jpg',
    alt: 'Aproximação do celular no bloco Mono demonstrando leitura NFC passiva',
  },
  {
    id: 'cortica',
    code: '03',
    title: 'Base em Cortiça Natural',
    description:
      'Não risca a mesa, não escorrega e protege a superfície onde o Mono ficar apoiado.',
    src: '/details/03-cortica.jpg',
    alt: 'Base em cortiça natural na parte inferior do bloco Mono',
  },
  {
    id: 'ambiente',
    code: '04',
    title: 'Objeto de Ambiente',
    description:
      'Projetado para compor a estante, a sala ou a cozinha — longe da sua mesa de trabalho.',
    src: '/details/04-ambiente.jpg',
    alt: 'Bloco Mono disposto em um ambiente da casa longe da mesa de trabalho',
  },
];

export function ExplodedViewSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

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
    if (prefersReducedMotion) {
      return;
    }

    let rafId: number | null = null;
    let lastIndex = -1;

    const updateActiveIndex = () => {
      rafId = null;
      const sectionEl = sectionRef.current;
      if (!sectionEl) {
        return;
      }

      const rect = sectionEl.getBoundingClientRect();
      const scrollableDistance = Math.max(rect.height - window.innerHeight, 1);
      const progress = Math.min(Math.max(-rect.top / scrollableDistance, 0), 1);
      const nextIndex = Math.min(
        DETAIL_ITEMS.length - 1,
        Math.floor(progress * DETAIL_ITEMS.length)
      );

      if (nextIndex !== lastIndex) {
        lastIndex = nextIndex;
        setActiveIndex(nextIndex);
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateActiveIndex);
      }
    };

    updateActiveIndex();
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

  function handleSelectItem(index: number) {
    const sectionEl = sectionRef.current;
    if (!sectionEl) {
      return;
    }

    const sectionTop = window.scrollY + sectionEl.getBoundingClientRect().top;
    const scrollableDistance = Math.max(sectionEl.offsetHeight - window.innerHeight, 1);
    const targetProgress =
      index === 0
        ? 0.05
        : index === DETAIL_ITEMS.length - 1
          ? 0.95
          : (index + 0.5) / DETAIL_ITEMS.length;

    window.scrollTo({
      top: sectionTop + scrollableDistance * targetProgress,
      behavior: 'smooth',
    });
  }

  function markImageFailed(id: string) {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }

  // Static accessible vertical list when user prefers reduced motion
  if (prefersReducedMotion) {
    return (
      <section
        aria-labelledby="exploded-view-heading"
        className="border-t border-hairline bg-canvas py-16 md:py-24"
      >
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-widest text-[#7A5638]">
              Sem bateria. Sem LED. Sem Wi-Fi.
            </p>
            <h2
              id="exploded-view-heading"
              className="mt-2.5 text-[1.625rem] font-medium leading-[1.18] tracking-tight text-ink sm:text-[2.125rem]"
            >
              Feito para ficar à mostra na sua casa, não escondido.
            </h2>
          </div>

          <ol className="mt-10 space-y-10 sm:mt-12 sm:space-y-12">
            {DETAIL_ITEMS.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-10"
              >
                <div className="lg:col-span-6">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E5E0D8] bg-[#EFECE5]">
                    {!failedImages[item.id] ? (
                      <img
                        src={item.src}
                        alt={item.alt}
                        decoding="async"
                        onError={() => markImageFailed(item.id)}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center px-6 text-center text-[13px] text-ink-muted">
                        {item.code} — {item.title}
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-l-2 border-[#1A1A1A] pl-4 lg:col-span-6">
                  <span className="text-[12px] font-medium tabular-nums tracking-[0.08em] text-ink-muted">
                    {item.code}
                  </span>
                  <h3 className="mt-1 text-[17px] font-medium tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-[1.6] text-ink-secondary lining-nums sm:text-[15px]">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="exploded-view-heading"
      className="relative h-[240vh] border-t border-hairline bg-canvas lg:h-[260vh]"
    >
      <div className="sticky top-0 flex min-h-screen items-center py-3 sm:py-14">
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          {/* Framing Copy */}
          <div className="max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-widest text-[#7A5638] sm:text-xs">
              Sem bateria. Sem LED. Sem Wi-Fi.
            </p>
            <h2
              id="exploded-view-heading"
              className="mt-1 text-[1.2rem] font-medium leading-[1.15] tracking-tight text-ink sm:mt-2.5 sm:text-[2.125rem]"
            >
              Feito para ficar à mostra na sua casa, não escondido.
            </h2>
          </div>

          {/* 2-Column Sticky Media Crossfade + Interactive Detail List */}
          <div className="mt-2.5 grid grid-cols-1 items-center gap-3 sm:mt-10 sm:gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Crossfade Media Frame */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E5E0D8] bg-[#EFECE5]">
                {DETAIL_ITEMS.map((item, index) => {
                  const isActive = index === activeIndex;
                  const isFailed = Boolean(failedImages[item.id]);

                  return (
                    <div
                      key={item.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                        isActive ? 'opacity-100' : 'pointer-events-none opacity-0'
                      }`}
                    >
                      {!isFailed ? (
                        <img
                          src={item.src}
                          alt={item.alt}
                          decoding="async"
                          onError={() => markImageFailed(item.id)}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center px-6 text-center text-[13px] text-ink-muted">
                          {item.code} — {item.title}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: 4 Interactive Items */}
            <div className="lg:col-span-6">
              <ol className="space-y-1.5 sm:space-y-4">
                {DETAIL_ITEMS.map((item, index) => {
                  const isActive = index === activeIndex;

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectItem(index)}
                        aria-current={isActive ? 'step' : undefined}
                        className={`w-full cursor-pointer border-l-2 py-1.5 pl-3 text-left transition-[opacity,border-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:py-3 sm:pl-4 ${
                          isActive
                            ? 'border-[#1A1A1A] opacity-100'
                            : 'border-[#DCD6CC] opacity-40 hover:opacity-75'
                        }`}
                      >
                        <div className="flex items-baseline gap-2 sm:gap-2.5">
                          <span className="text-[11px] font-medium tabular-nums tracking-[0.08em] text-ink-muted sm:text-[12px]">
                            {item.code}
                          </span>
                          <h3 className="text-[13px] font-medium leading-tight tracking-tight text-ink sm:text-[16px]">
                            {item.title}
                          </h3>
                        </div>
                        <p className="mt-0.5 pl-[22px] text-[11.5px] leading-[1.35] text-ink-secondary lining-nums sm:mt-1 sm:pl-[26px] sm:text-[14px] sm:leading-[1.55]">
                          {item.description}
                        </p>
                      </button>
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
