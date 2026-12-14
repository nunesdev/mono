import { useCallback, useRef, useState } from 'react';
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
import { trackOfferIntent } from './lib/analytics';
import type { OfferPlanId } from './lib/config';
import type { CtaSource } from './lib/pixel';

export function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<OfferPlanId>('single_1');
  const [ctaSource, setCtaSource] = useState<CtaSource>('header');
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const openWaitlist = useCallback(
    (plan: OfferPlanId, source: CtaSource, triggerEl?: HTMLElement | null) => {
      lastTriggerRef.current = triggerEl ?? null;
      setSelectedPlan(plan);
      setCtaSource(source);
      setModalOpen(true);
      trackOfferIntent(plan, source);
    },
    []
  );

  const handleOpenModal = useCallback(
    (source: CtaSource, triggerEl?: HTMLElement | null) => {
      openWaitlist('single_1', source, triggerEl);
    },
    [openWaitlist]
  );

  const handleSelectOffer = useCallback(
    (plan: OfferPlanId, triggerEl?: HTMLElement | null) => {
      openWaitlist(plan, 'offer_card', triggerEl);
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
      <Header onOpenModal={handleOpenModal} />

      <main>
        {/* Seção 1 — Hero */}
        <HeroSection />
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
        ctaSource={ctaSource}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default App;
