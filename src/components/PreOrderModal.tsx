import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { OFFER_PLANS, type OfferPlanId } from '../lib/config';
import { trackPlanIntent, trackWaitlistLead } from '../lib/pixel';
import {
  isValidEmail,
  submitWaitlistLead,
  WaitlistError,
  type WaitlistPlatform,
} from '../lib/waitlist';

interface PreOrderModalProps {
  isOpen: boolean;
  initialPlan: OfferPlanId;
  onClose: () => void;
}

const PLAN_OPTIONS: readonly OfferPlanId[] = ['single_1', 'kit_2'];

const PLATFORM_OPTIONS: readonly { value: WaitlistPlatform; label: string }[] = [
  { value: 'iphone', label: 'iPhone' },
  { value: 'android', label: 'Android' },
];

export function PreOrderModal({ isOpen, initialPlan, onClose }: PreOrderModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const emailInputId = useId();
  const whatsappInputId = useId();
  const planSwitcherLabelId = useId();
  const platformLabelId = useId();

  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const [selectedPlan, setSelectedPlan] = useState<OfferPlanId>(initialPlan);
  const [platform, setPlatform] = useState<WaitlistPlatform | null>(null);
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const activePlan = OFFER_PLANS[selectedPlan];
  const selectedPlatformLabel =
    platform === 'iphone' ? 'iPhone' : platform === 'android' ? 'Android' : '';

  function resetFormState(nextPlan: OfferPlanId = initialPlan) {
    setSelectedPlan(nextPlan);
    setPlatform(null);
    setEmail('');
    setWhatsapp('');
    setErrorMessage(null);
    setIsSubmitting(false);
    setIsSuccess(false);
  }

  // Sync pre-selected plan on open and reset errors (preserving clean initial state)
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setSelectedPlan(initialPlan);
    setErrorMessage(null);
  }, [isOpen, initialPlan]);

  // Manage initial focus when modal opens or transitions to success
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      if (isSuccess) {
        closeButtonRef.current?.focus();
      } else {
        emailInputRef.current?.focus();
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, isSuccess]);

  // Lock background scroll while modal is open & handle Escape key
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        event.preventDefault();
        if (isSuccess) {
          resetFormState(initialPlan);
        }
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isSubmitting, isSuccess, initialPlan, onClose]);

  if (!isOpen) {
    return null;
  }

  function handleClose() {
    if (isSubmitting) {
      return;
    }

    if (isSuccess) {
      resetFormState(initialPlan);
    }

    onClose();
  }

  function handlePlanSwitch(nextPlan: OfferPlanId) {
    if (nextPlan === selectedPlan || isSubmitting) {
      return;
    }

    setSelectedPlan(nextPlan);
    trackPlanIntent(nextPlan);
    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setErrorMessage(null);

    if (!platform) {
      setErrorMessage('Selecione se você usa iPhone ou Android para continuar.');
      return;
    }

    if (!isValidEmail(email)) {
      setErrorMessage('Informe um e-mail válido para entrar na lista.');
      emailInputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      await submitWaitlistLead({
        plan: selectedPlan,
        platform,
        email,
        whatsapp: whatsapp.trim() || undefined,
      });

      // Fire Lead + custom waitlist_submit event ONLY after RPC resolves without error
      trackWaitlistLead(selectedPlan, platform);
      setIsSuccess(true);
    } catch (err) {
      const message =
        err instanceof WaitlistError
          ? err.message
          : 'Não foi possível concluir seu cadastro agora. Tente novamente em instantes.';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-hairline-strong bg-surface p-6 shadow-sm sm:rounded-2xl sm:p-8"
      >
        {/* Close Button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={handleClose}
          disabled={isSubmitting}
          aria-label="Fechar janela da lista de espera"
          className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-well hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-40"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
            <path
              d="M4 4 L12 12 M12 4 L4 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {isSuccess ? (
          <div className="py-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline-strong bg-well text-ink">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
                <path
                  d="M3.5 8.5 L6.5 11.5 L12.5 5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h2
              id={titleId}
              className="mt-5 text-[1.375rem] font-medium leading-tight tracking-tight text-ink"
            >
              Você está na lista de prioridade.
            </h2>

            <p
              id={descriptionId}
              className="mt-3 text-[14px] leading-relaxed text-ink-secondary lining-nums"
            >
              Registramos seu e-mail (<span className="text-ink">{email.trim().toLowerCase()}</span>
              ) na lista de espera do Mono. Nenhuma cobrança é feita hoje — avisaremos assim que o
              envio for liberado.
            </p>

            <dl className="mt-5 space-y-2 rounded-xl border border-hairline bg-well/60 p-3.5 text-[13px] lining-nums">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-ink-muted">Opção</dt>
                <dd className="text-right font-medium text-ink">{activePlan.summaryText}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-hairline pt-2">
                <dt className="text-ink-muted">Aparelho</dt>
                <dd className="font-medium text-ink">{selectedPlatformLabel}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleClose}
              className="mt-6 w-full cursor-pointer rounded-full bg-ink px-6 py-3 text-[14px] font-medium text-canvas transition-colors hover:bg-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Fechar
            </button>
          </div>
        ) : (
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#7A5638]">
              Lista de espera • iPhone ou Android com NFC
            </p>

            <h2
              id={titleId}
              className="mt-2 pr-8 text-[1.375rem] font-medium leading-tight tracking-tight text-ink"
            >
              Reserve sua vaga na primeira tiragem.
            </h2>

            <p id={descriptionId} className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
              Nenhuma cobrança é feita hoje — você entra na lista de prioridade e só paga quando
              estiver pronto para envio.
            </p>

            {/* Selected Option Summary + Plan Switcher */}
            <div className="mt-5 rounded-xl border border-hairline-strong bg-well/70 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                Opção selecionada
              </p>
              <p className="mt-1 text-[13.5px] font-medium leading-snug text-ink lining-nums">
                {activePlan.summaryText}
              </p>

              <div
                role="group"
                aria-labelledby={planSwitcherLabelId}
                className="mt-3 grid grid-cols-2 gap-2"
              >
                <span id={planSwitcherLabelId} className="sr-only">
                  Alternar opção de oferta
                </span>
                {PLAN_OPTIONS.map((planId) => {
                  const option = OFFER_PLANS[planId];
                  const isSelected = selectedPlan === planId;
                  return (
                    <button
                      key={planId}
                      type="button"
                      aria-pressed={isSelected}
                      disabled={isSubmitting}
                      onClick={() => handlePlanSwitch(planId)}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60 ${
                        isSelected
                          ? planId === 'kit_2'
                            ? 'border-[#7A5638] bg-surface text-ink'
                            : 'border-ink bg-surface text-ink'
                          : 'border-transparent bg-transparent text-ink-muted hover:bg-surface/60 hover:text-ink'
                      }`}
                    >
                      <span className="block text-[12.5px] font-medium leading-tight">
                        {option.title}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] text-ink-secondary lining-nums">
                        {option.formattedPrice}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              {/* Required Field 1: Platform Toggle (starts unselected) */}
              <div>
                <span id={platformLabelId} className="block text-[13px] font-medium text-ink">
                  Qual aparelho você usa?
                </span>
                <div
                  role="group"
                  aria-labelledby={platformLabelId}
                  className="mt-2 grid grid-cols-2 gap-2.5"
                >
                  {PLATFORM_OPTIONS.map((option) => {
                    const isSelected = platform === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={isSelected}
                        disabled={isSubmitting}
                        onClick={() => {
                          setPlatform(option.value);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        className={`cursor-pointer rounded-xl border px-4 py-3 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60 ${
                          isSelected
                            ? 'border-ink bg-ink text-canvas'
                            : 'border-hairline-strong bg-canvas text-ink hover:border-ink/50'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Required Field 2: Email */}
              <div>
                <label
                  htmlFor={emailInputId}
                  className="block text-[13px] font-medium text-ink"
                >
                  E-mail
                </label>
                <input
                  ref={emailInputRef}
                  id={emailInputId}
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={isSubmitting}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="voce@email.com"
                  aria-invalid={Boolean(errorMessage && !isValidEmail(email))}
                  className="mt-1.5 w-full rounded-xl border border-hairline-strong bg-canvas px-4 py-3 text-[15px] text-ink placeholder:text-ink-muted/75 transition-colors focus:border-ink focus:outline-none disabled:opacity-60"
                />
              </div>

              {/* Optional Field 3: WhatsApp */}
              <div>
                <label
                  htmlFor={whatsappInputId}
                  className="flex items-baseline justify-between text-[13px] font-medium text-ink"
                >
                  <span>WhatsApp</span>
                  <span className="text-[11.5px] font-normal text-ink-muted">Opcional</span>
                </label>
                <input
                  id={whatsappInputId}
                  name="whatsapp"
                  type="tel"
                  autoComplete="tel"
                  disabled={isSubmitting}
                  value={whatsapp}
                  onChange={(event) => {
                    setWhatsapp(event.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="(11) 99999-9999"
                  className="mt-1.5 w-full rounded-xl border border-hairline-strong bg-canvas px-4 py-3 text-[15px] text-ink placeholder:text-ink-muted/75 lining-nums transition-colors focus:border-ink focus:outline-none disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full cursor-pointer rounded-full bg-ink px-6 py-3.5 text-[15px] font-medium text-canvas lining-nums transition-colors hover:bg-ink/90 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Entrando na lista...' : `Entrar na lista — ${activePlan.title}`}
              </button>

              {/* Discreet error feedback directly below submit button */}
              {errorMessage && (
                <p
                  role="alert"
                  className="text-center text-[13px] leading-snug text-[#7A5638]"
                >
                  {errorMessage}
                </p>
              )}

              <p className="text-center text-[12px] text-ink-muted">
                Sem spam. Usamos seu contato apenas para avisar quando o envio for liberado.
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
