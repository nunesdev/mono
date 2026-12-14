interface BenefitItem {
  number: string;
  title: string;
  description: string;
}

const DAILY_BENEFITS: readonly BenefitItem[] = [
  {
    number: '01',
    title: 'Trabalho e estudo sem interrupções',
    description:
      'Encoste antes de começar e deixe o bloco longe da mesa. Você entra em foco profundo sem quebrar o raciocínio a cada notificação ou pausa automática no feed.',
  },
  {
    number: '02',
    title: 'Noites longe da tela na cama',
    description:
      'Mantenha o celular no quarto como despertador, mas sem Instagram, TikTok ou YouTube. Com o Mono dormindo na sala, o último gesto do dia deixa de ser rolar tela.',
  },
  {
    number: '03',
    title: 'Presença de verdade fora do trabalho',
    description:
      'Jantar, ler, treinar ou ficar com quem você gosta sem a mão ir automaticamente para o bolso. O celular continua útil para o essencial, sem disputar sua atenção.',
  },
];

export function UseModesSection() {
  return (
    <section
      aria-labelledby="beneficios-heading"
      className="border-t border-hairline bg-canvas py-16 md:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-medium uppercase tracking-widest text-[#7A5638]">
            NO SEU DIA A DIA
          </p>
          <h2
            id="beneficios-heading"
            className="mt-3 text-[1.625rem] font-medium leading-[1.2] tracking-tight text-ink sm:text-[2rem]"
          >
            Onde o Mono muda a sua rotina.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 md:grid-cols-3 md:gap-5">
          {DAILY_BENEFITS.map((benefit) => (
            <article
              key={benefit.title}
              className="flex flex-col justify-between rounded-2xl border border-hairline bg-surface p-6 sm:p-7"
            >
              <div>
                <span className="text-[11px] font-medium tabular-nums lining-nums tracking-[0.12em] text-ink-muted">
                  {benefit.number}
                </span>
                <h3 className="mt-3 text-[18px] font-medium leading-snug tracking-tight text-ink">
                  {benefit.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.65] text-ink-secondary sm:text-[15px]">
                  {benefit.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
