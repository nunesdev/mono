interface StepItem {
  number: string;
  title: string;
  description: string;
}

const STEPS: readonly StepItem[] = [
  {
    number: '01',
    title: 'Escolha o que trava',
    description:
      'No app gratuito do Mono, selecione apenas os aplicativos que drenam seu tempo. Ligações, WhatsApp, banco, mapas e câmera continuam liberados se você quiser.',
  },
  {
    number: '02',
    title: 'Encoste no bloco',
    description:
      'Aproxime o seu iPhone ou Android do Mono. O bloqueio ativa na hora via NFC, sem precisar parear Bluetooth nem apertar nada no bloco.',
  },
  {
    number: '03',
    title: 'Afaste o desbloqueio',
    description:
      'Deixe o Mono na sala, na cozinha ou em outro cômodo. Para abrir aqueles aplicativos de novo, você precisa levantar e encostar o celular nele.',
  },
];

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="como-funciona-heading"
      className="border-t border-hairline bg-canvas py-16 md:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-medium uppercase tracking-widest text-[#7A5638]">
            COMO FUNCIONA
          </p>
          <h2
            id="como-funciona-heading"
            className="mt-3 text-[1.625rem] font-medium leading-[1.2] tracking-tight text-ink sm:text-[2rem]"
          >
            Três passos. Zero configuração complexa.
          </h2>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-8 sm:mt-14 md:grid-cols-3 md:gap-10">
          {STEPS.map((step) => (
            <li key={step.number} className="border-t border-hairline-strong pt-5">
              <span className="text-[12px] font-medium tabular-nums lining-nums tracking-[0.1em] text-[#7A5638]">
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
