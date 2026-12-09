import { useCallback, useRef, useState } from 'react';
import { ExplodedViewSection } from './components/ExplodedViewSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { OfferSection } from './components/OfferSection';
import { PreOrderModal } from './components/PreOrderModal';
import { UseModesSection } from './components/UseModesSection';
import { trackInitiateCheckout, type CtaSource } from './lib/pixel';

export function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [ctaSource, setCtaSource] = useState<CtaSource>('hero');
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const handleOpenModal = useCallback((source: CtaSource, triggerEl?: HTMLElement | null) => {
    lastTriggerRef.current = triggerEl ?? null;
    setCtaSource(source);
    setModalOpen(true);
    trackInitiateCheckout(source);
  }, []);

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
        <HeroSection onOpenModal={handleOpenModal} />
        <HowItWorksSection />
        <UseModesSection />
        <ExplodedViewSection />
        <OfferSection onOpenModal={handleOpenModal} />
        <FaqSection />
      </main>

      <Footer />

      <PreOrderModal
        isOpen={modalOpen}
        ctaSource={ctaSource}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default App;
