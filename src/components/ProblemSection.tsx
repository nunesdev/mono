export function ProblemSection() {
  return (
    <section
      aria-labelledby="problema-heading"
      className="border-t border-hairline bg-canvas py-16 md:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-[#7A5638]">
            POR QUE BLOQUEIOS NO CELULAR NÃO FUNCIONAM
          </p>

          <h2
            id="problema-heading"
            className="mt-3 text-[1.625rem] font-medium leading-[1.2] tracking-tight text-ink sm:text-[2rem] md:text-[2.25rem]"
          >
            O problema não é falta de disciplina. É o botão de ignorar estar a um toque.
          </h2>

          <p className="mt-6 text-[15px] leading-[1.75] text-ink-secondary sm:text-[16px]">
            Você pega o celular para responder uma mensagem e, meia hora depois, ainda está rolando
            o feed. Tenta colocar limite de tempo no próprio aparelho, mas na primeira distração
            basta tocar em &ldquo;ignorar por 15 minutos&rdquo; — e o hábito vence de novo.
          </p>

          <p className="mt-5 text-[15px] font-medium leading-[1.7] text-[#1A1A1A] sm:text-[17px]">
            Força de vontade falha quando a trava e a distração vivem na mesma tela. O Mono tira o
            desbloqueio da sua mão e transforma o foco em um gesto físico.
          </p>
        </div>
      </div>
    </section>
  );
}
