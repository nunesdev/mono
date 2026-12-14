interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'O Mono bloqueia ligações, WhatsApp, Uber ou app do banco?',
    answer:
      'Não. Você escolhe exatamente quais aplicativos quer travar em cada sessão. Chamadas, mensagens importantes, bancos, mapas e câmera podem continuar sempre liberados.',
  },
  {
    question: 'E se eu sair de casa com o celular bloqueado e tiver uma emergência?',
    answer:
      'O aplicativo conta com um desbloqueio de emergência para imprevistos fora de casa, mantendo a segurança sem transformar o bloqueio em algo fácil de burlar no dia a dia.',
  },
  {
    question: 'Precisa carregar na tomada ou trocar bateria?',
    answer:
      'Não. O Mono utiliza tecnologia NFC passiva: não tem bateria, não usa fios e não precisa de manutenção.',
  },
  {
    question: 'Funciona com capinha no iPhone e no Android?',
    answer:
      'Sim, funciona com a maioria das capinhas de uso diário. Basta que o seu iPhone ou Android tenha leitor NFC ativo.',
  },
  {
    question: 'Qual é a garantia?',
    answer:
      'Você tem 7 dias corridos após o recebimento para testar e devolver com reembolso integral conforme o Código de Defesa do Consumidor, além de 1 ano de garantia contra defeitos de fabricação ou falha no chip NFC.',
  },
];

export function FaqSection() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="border-t border-hairline bg-canvas py-16 md:py-24"
    >
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#7A5638]">
            PERGUNTAS FREQUENTES
          </p>
          <h2
            id="faq-heading"
            className="mt-3 text-[1.625rem] font-medium leading-[1.2] tracking-tight text-ink sm:text-[2rem]"
          >
            Dúvidas frequentes
          </h2>
        </div>

        <div className="mt-8 divide-y divide-hairline border-y border-hairline sm:mt-10">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} className="group py-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 text-left text-[15px] font-medium leading-snug text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:text-[16px]">
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="relative flex h-6 w-6 shrink-0 items-center justify-center text-ink-muted transition-transform duration-200 group-open:rotate-45"
                >
                  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
                    <path
                      d="M8 3.25 V12.75 M3.25 8 H12.75"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </summary>
              <p className="mt-3 pr-8 text-[14px] leading-[1.65] text-ink-secondary lining-nums sm:text-[15px]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
