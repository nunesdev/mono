import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { trackWaitlistPlanSwitch, trackWaitlistSubmit } from '../lib/analytics';
import { OFFER_PLANS, type DeviceType, type OfferPlanId } from '../lib/config';
import { submitLead, validateContact } from '../lib/leads';
import type { CtaSource } from '../lib/pixel';

interface PreOrderModalProps {
  isOpen: boolean;
  initialPlan: OfferPlanId;
  ctaSource: CtaSource;
  onClose: () => void;
}

const PLAN_OPTIONS: readonly OfferPlanId[] = ['single_1', 'kit_2'];

const DEVICE_OPTIONS: readonly { value: DeviceType; label: string }[] = [
  { value: 'iphone', label: 'iPhone' },
  { value: 'android', label: 'Android' },
];

export function PreOrderModal({
  isOpen,
  initialPlan,
  ctaSource,
  onClose,
}: PreOrderModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const contactInputId = useId();
  const planSwitcherLabelId = useId();
  const deviceLabelId = useId();

  const contactInputRef = useRef<HTMLInputElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const [selectedPlan, setSelectedPlan] = useState<OfferPlanId>(initialPlan);
  const [device, setDevice] = useState<DeviceType | null>(null);
  const [contact, setContact] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  const activePlan = OFFER_PLANS[selectedPlan];
  const selectedDeviceLabel =
    device === 'iphone' ? 'iPhone' : device === 'android' ? 'Android' : '';

  // Sync pre-selected plan and reset device/transient state whenever modal opens
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setSelectedPlan(initialPlan);
    setDevice(null);
    setValidationError(null);
    setSubmitError(null);
    setStatus('idle');
  }, [isOpen, initialPlan]);

  // Manage initial focus when modal opens or transitions to success
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      if (status === 'success') {
        closeButtonRef.current?.focus();
      } else {
        contactInputRef.current?.focus();
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, status]);

  // Lock background scroll while modal is open & handle ESC key
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && status !== 'submitting') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, status]);

  if (!isOpen) {
    return null;
  }

  function handlePlanSwitch(nextPlan: OfferPlanId) {
    if (nextPlan === selectedPlan || status === 'submitting') {
      return;
    }

    trackWaitlistPlanSwitch(selectedPlan, nextPlan);
    setSelectedPlan(nextPlan);
    if (submitError) {
      setSubmitError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'submitting') {
      return;
    }

    setSubmitError(null);

    if (!device) {
      setValidationError('Selecione se você usa iPhone ou Android para continuar.');
      return;
    }

    const contactCheck = validateContact(contact);
    if (!contactCheck.valid) {
      setValidationError(contactCheck.message ?? 'Preencha seu WhatsApp ou e-mail.');
      contactInputRef.current?.focus();
      return;
    }

    setValidationError(null);
    setStatus('submitting');

    const result = await submitLead({
      contact,
      plan: selectedPlan,
      device,
      ctaSource,
    });

    if (result.ok) {
      // Fire conversion events ONLY after HTTP 2xx confirmation
      trackWaitlistSubmit(selectedPlan, device);
      setStatus('success');
      return;
    }

    setStatus('idle');
    setSubmitError(result.error);
  }

  function handleBackdropClick() {
    if (status !== 'submitting') {
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
      onClick={handleBackdropClick}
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
          onClick={onClose}
          disabled={status === 'submitting'}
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

        {status === 'success' ? (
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
              Recebemos seu contato ({contact.trim()}) para{' '}
              <span className="font-medium text-ink">{activePlan.summaryText}</span> (
              {selectedDeviceLabel}). Nenhuma cobrança é feita hoje — avisaremos assim que estiver
              pronto para envio.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-7 w-full cursor-pointer rounded-full bg-ink px-6 py-3 text-[14px] font-medium text-canvas transition-colors hover:bg-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Voltar para a página
            </button>
          </div>
        ) : (
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              Lista de espera • iPhone ou Android com NFC
            </p>

            <h2
              id={titleId}
              className="mt-2 pr-8 text-[1.375rem] font-medium leading-tight tracking-tight text-ink"
            >
              Reserve sua vaga na primeira tiragem.
            </h2>

            <p id={descriptionId} className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
              Estamos abrindo a lista de prioridade para a primeira tiragem. Nenhuma cobrança é
              feita hoje — você só paga quando estiver pronto para envio.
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
                      onClick={() => handlePlanSwitch(planId)}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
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
              {/* Required Field 1: Device Toggle (no pre-selection) */}
              <div>
                <span id={deviceLabelId} className="block text-[13px] font-medium text-ink">
                  Qual aparelho você usa?
                </span>
                <div
                  role="group"
                  aria-labelledby={deviceLabelId}
                  className="mt-2 grid grid-cols-2 gap-2.5"
                >
                  {DEVICE_OPTIONS.map((option) => {
                    const isSelected = device === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setDevice(option.value);
                          if (validationError) setValidationError(null);
                          if (submitError) setSubmitError(null);
                        }}
                        className={`cursor-pointer rounded-xl border px-4 py-3 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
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

              {/* Required Field 2: Email or WhatsApp */}
              <div>
                <label
                  htmlFor={contactInputId}
                  className="block text-[13px] font-medium text-ink"
                >
                  E-mail ou WhatsApp
                </label>
                <input
                  ref={contactInputRef}
                  id={contactInputId}
                  name="contact"
                  type="text"
                  autoComplete="email"
                  required
                  value={contact}
                  onChange={(event) => {
                    setContact(event.target.value);
                    if (validationError) setValidationError(null);
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="voce@email.com ou (11) 99999-9999"
                  aria-invalid={Boolean(validationError && !validateContact(contact).valid)}
                  className="mt-2 w-full rounded-xl border border-hairline-strong bg-canvas px-4 py-3 text-[15px] text-ink placeholder:text-ink-muted/75 transition-colors focus:border-ink focus:outline-none"
                />
              </div>

              {/* Validation or Submission Error */}
              {(validationError || submitError) && (
                <p
                  role="alert"
                  className="rounded-xl border border-hairline-strong bg-well px-3.5 py-2.5 text-[13px] leading-snug text-ink"
                >
                  {validationError ?? submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full cursor-pointer rounded-full bg-ink px-6 py-3.5 text-[15px] font-medium text-canvas lining-nums transition-colors hover:bg-ink/90 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'submitting'
                  ? 'Enviando...'
                  : `Entrar na lista — ${activePlan.title}`}
              </button>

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
