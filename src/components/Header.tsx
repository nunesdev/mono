import { PRICE_BRL } from '../lib/config';
import type { CtaSource } from '../lib/pixel';

interface HeaderProps {
  onOpenModal: (source: CtaSource, triggerEl?: HTMLElement | null) => void;
}

export function Header({ onOpenModal }: HeaderProps) {
  return (
    <header className="w-full border-b border-hairline/80 bg-canvas/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
        <a
          href="#"
          className="text-[15px] font-medium uppercase tracking-[0.18em] text-ink transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          aria-label="Mono — início"
        >
          mono
        </a>

        <button
          type="button"
          onClick={(event) => onOpenModal('header', event.currentTarget)}
          className="cursor-pointer rounded-full border border-hairline-strong bg-transparent px-4 py-2 text-[13px] font-medium text-ink lining-nums transition-colors hover:border-ink hover:bg-ink hover:text-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:px-5 sm:text-sm"
        >
          Reservar — R$&nbsp;{PRICE_BRL}
        </button>
      </div>
    </header>
  );
}
