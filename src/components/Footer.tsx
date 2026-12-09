export function Footer() {
  return (
    <footer className="border-t border-hairline bg-canvas py-10 sm:py-12">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-3 px-5 text-[13px] text-ink-muted sm:flex-row sm:items-center sm:px-8">
        <p className="tracking-[0.02em]">mono — feito no Brasil</p>
        <a
          href="mailto:contato@withheiz.com"
          className="transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          contato@withheiz.com
        </a>
      </div>
    </footer>
  );
}
