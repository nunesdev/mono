interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'E se eu sair de casa e esquecer de destravar?',
    answer:
      'Você tem 2 desbloqueios de emergência imediatos por mês direto no aplicativo. Caso já tenha usado os dois, pode acionar o modo de espera de 20 minutos — um tempo de segurança para resolver imprevistos fora de casa sem abrir brecha para o impulso.',
  },
  {
    question: 'Por que pagar R$ 99 se o celular já tem Tempo de Uso grátis?',
    answer:
      'O bloqueio nativo do sistema está sempre a dois toques de ser ignorado no piloto automático. O Mono tira essa decisão da tela e transfere para o ambiente: para destravar, você precisa levantar da cadeira e ir até outro cômodo.',
  },
  {
    question: 'Funciona no Android sem NFC?',
    answer:
      'Sim. A base de cortiça natural traz um QR Code discreto gravado para que qualquer Android sem leitor NFC possa travar e destravar pela câmera com a mesma fricção física.',
  },
  {
    question: 'Precisa pagar mensalidade depois?',
    answer:
      'Não. O valor de R$ 99 é um pagamento único (mais o frete calculado no envio) e garante acesso vitalício ao aplicativo para iOS e Android, sem cobranças recorrentes.',
  },
  {
    question: 'Ele bloqueia ligações, Uber ou banco?',
    answer:
      'Não. Você escolhe exatamente quais aplicativos entram em cada modo de uso. Ligações, aplicativos de banco, mapas, transporte e ferramentas essenciais continuam sempre liberados.',
  },
];

export function FaqSection() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="border-t border-hairline bg-canvas py-16 sm:py-24"
    >
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            Perguntas frequentes
          </p>
          <h2
            id="faq-heading"
            className="mt-3 text-[1.625rem] font-medium leading-[1.2] tracking-tight text-ink sm:text-[2rem]"
          >
            Dúvidas antes de reservar.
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
              <p className="mt-3 pr-8 text-[14px] leading-[1.65] text-ink-secondary sm:text-[15px]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
