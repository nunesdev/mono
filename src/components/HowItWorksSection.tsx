interface StepItem {
  number: string;
  title: string;
  description: string;
}

const STEPS: readonly StepItem[] = [
  {
    number: '01',
    title: 'Escolha o que drena seu tempo',
    description:
      'Selecione no app quais aplicativos quer travar (Instagram, TikTok, WhatsApp, jogos ou apps de IA). Ligações, bancos e mapas continuam livres.',
  },
  {
    number: '02',
    title: 'Encoste no bloco',
    description:
      'Aproxime o celular do Mono e deixe o bloco longe da sua mesa — na sala, na cozinha ou na gaveta. Os apps escolhidos ficam inacessíveis.',
  },
  {
    number: '03',
    title: 'Destrava só no físico',
    description:
      'Sem botão de "ignorar por mais 15 minutos". Para voltar a usar, você precisa levantar e encostar o celular no bloco novamente.',
  },
];

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="como-funciona-heading"
      className="border-t border-hairline bg-canvas py-16 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="max-w-xl">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            Como funciona
          </p>
          <h2
            id="como-funciona-heading"
            className="mt-3 text-[1.625rem] font-medium leading-[1.2] tracking-tight text-ink sm:text-[2rem]"
          >
            Fricção física no lugar de força de vontade.
          </h2>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-8 sm:mt-14 md:grid-cols-3 md:gap-10">
          {STEPS.map((step) => (
            <li key={step.number} className="border-t border-hairline-strong pt-5">
              <span className="text-[12px] font-medium tabular-nums tracking-[0.1em] text-ink-muted">
                {step.number}
              </span>
              <h3 className="mt-2.5 text-[17px] font-medium leading-snug tracking-tight text-ink">
                {step.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.65] text-ink-secondary sm:text-[15px]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
