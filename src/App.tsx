import { useCallback, useEffect, useRef, useState } from 'react';
import { ExplodedViewSection } from './components/ExplodedViewSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { OfferSection } from './components/OfferSection';
import { PreOrderModal } from './components/PreOrderModal';
import { ProblemSection } from './components/ProblemSection';
import { UseModesSection } from './components/UseModesSection';
import type { OfferPlanId } from './lib/config';
import { initPixel, trackPlanIntent, type CtaSource } from './lib/pixel';
import { captureAttribution } from './lib/waitlist';

export function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<OfferPlanId>('single_1');
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  // Initialize attribution capture and Meta Pixel once on mount (idempotent under StrictMode)
  useEffect(() => {
    captureAttribution();
    initPixel();
  }, []);

  const openWaitlist = useCallback((plan: OfferPlanId, triggerEl?: HTMLElement | null) => {
    lastTriggerRef.current = triggerEl ?? null;
    setSelectedPlan(plan);
    setModalOpen(true);
    trackPlanIntent(plan);
  }, []);

  const handleOpenGeneralCta = useCallback(
    (_source: CtaSource, triggerEl?: HTMLElement | null) => {
      openWaitlist('single_1', triggerEl);
    },
    [openWaitlist]
  );

  const handleSelectOffer = useCallback(
    (plan: OfferPlanId, triggerEl?: HTMLElement | null) => {
      openWaitlist(plan, triggerEl);
    },
    [openWaitlist]
  );

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    const trigger = lastTriggerRef.current;
    if (trigger) {
      window.requestAnimationFrame(() => {
        trigger.focus();
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-canvas text-ink overflow-x-clip">
      <Header onOpenModal={handleOpenGeneralCta} />

      <main>
        {/* Seção 1 — Hero */}
        <HeroSection onOpenModal={handleOpenGeneralCta} />
        {/* Seção 2 — A Dor e o Problema Real */}
        <ProblemSection />
        {/* Seção 3 — Como Funciona */}
        <HowItWorksSection />
        {/* Seção 4 — Benefícios no Dia a Dia */}
        <UseModesSection />
        {/* Seção 5 — O Objeto */}
        <ExplodedViewSection />
        {/* Seção 6 — Investimento e Ofertas */}
        <OfferSection onSelectOffer={handleSelectOffer} />
        {/* Seção 7 — Perguntas Frequentes */}
        <FaqSection />
      </main>

      <Footer />

      <PreOrderModal
        isOpen={modalOpen}
        initialPlan={selectedPlan}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default App;
