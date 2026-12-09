interface UseModeItem {
  title: string;
  tag: string;
  description: string;
}

const USE_MODES: readonly UseModeItem[] = [
  {
    title: 'Foco Profundo',
    tag: 'Trabalho e estudo',
    description:
      'Trava redes sociais e apps de IA (ChatGPT, Claude, Gemini) para trabalhar ou estudar sem distrações nem atalhos.',
  },
  {
    title: 'Pós-Expediente',
    tag: 'Fim do dia',
    description:
      'Bloqueia WhatsApp, e-mail e Slack ao chegar em casa, mantendo ligações liberadas para emergências.',
  },
  {
    title: 'Noite Limpa',
    tag: 'Antes de dormir',
    description:
      'Deixe o bloco na cozinha antes de dormir e encerre o hábito automático de rolar a tela na cama.',
  },
];

export function UseModesSection() {
  return (
    <section
      aria-labelledby="modos-de-uso-heading"
      className="border-t border-hairline bg-canvas py-16 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="max-w-xl">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            Modos de uso
          </p>
          <h2
            id="modos-de-uso-heading"
            className="mt-3 text-[1.625rem] font-medium leading-[1.2] tracking-tight text-ink sm:text-[2rem]"
          >
            Um objeto, diferentes fronteiras ao longo do dia.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 md:grid-cols-3 md:gap-5">
          {USE_MODES.map((mode) => (
            <article
              key={mode.title}
              className="flex flex-col justify-between rounded-2xl border border-hairline bg-surface p-6 sm:p-7"
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                  {mode.tag}
                </p>
                <h3 className="mt-3 text-[18px] font-medium tracking-tight text-ink">
                  {mode.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.65] text-ink-secondary sm:text-[15px]">
                  {mode.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
