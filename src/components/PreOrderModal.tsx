import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { PRICE_BRL } from '../lib/config';
import { submitLead, validateContact } from '../lib/leads';
import { trackLead, type CtaSource, type DeviceOS } from '../lib/pixel';

interface PreOrderModalProps {
  isOpen: boolean;
  ctaSource: CtaSource;
  onClose: () => void;
}

const DEVICE_OPTIONS: readonly DeviceOS[] = ['iPhone', 'Android'];

export function PreOrderModal({ isOpen, ctaSource, onClose }: PreOrderModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const contactInputId = useId();
  const deviceLabelId = useId();

  const contactInputRef = useRef<HTMLInputElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const [contact, setContact] = useState('');
  const [deviceOs, setDeviceOs] = useState<DeviceOS | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  // Reset transient errors when reopening
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setValidationError(null);
    setSubmitError(null);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'submitting') {
      return;
    }

    setSubmitError(null);

    const contactCheck = validateContact(contact);
    if (!contactCheck.valid) {
      setValidationError(contactCheck.message ?? 'Preencha seu WhatsApp ou e-mail.');
      contactInputRef.current?.focus();
      return;
    }

    if (!deviceOs) {
      setValidationError('Selecione se você usa iPhone ou Android.');
      return;
    }

    setValidationError(null);
    setStatus('submitting');

    const result = await submitLead({
      contact,
      deviceOs,
      ctaSource,
    });

    if (result.ok) {
      // Fire Meta Pixel Lead ONLY after HTTP 2xx confirmation
      trackLead(deviceOs);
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
        className="relative w-full max-w-md rounded-t-2xl border border-hairline-strong bg-surface p-6 shadow-sm sm:rounded-2xl sm:p-8"
      >
        {/* Close Button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          disabled={status === 'submitting'}
          aria-label="Fechar janela de reserva"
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

            <p id={descriptionId} className="mt-3 text-[14px] leading-relaxed text-ink-secondary">
              Recebemos seu contato ({contact.trim()}) para o Mono ({deviceOs}). Estamos abrindo a
              lista de prioridade para a primeira tiragem — nenhuma cobrança é feita hoje e você só
              paga (R$ {PRICE_BRL} + frete) quando estiver pronto para envio.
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
              Pré-venda • R$ {PRICE_BRL}
            </p>

            <h2
              id={titleId}
              className="mt-2 pr-8 text-[1.375rem] font-medium leading-tight tracking-tight text-ink"
            >
              Reserve sua unidade na primeira tiragem.
            </h2>

            <p id={descriptionId} className="mt-2.5 text-[14px] leading-relaxed text-ink-secondary">
              Estamos abrindo a lista de prioridade para a primeira tiragem. Nenhuma cobrança é
              feita hoje — você só paga quando estiver pronto para envio.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              {/* Field 1: WhatsApp or Email */}
              <div>
                <label
                  htmlFor={contactInputId}
                  className="block text-[13px] font-medium text-ink"
                >
                  WhatsApp ou E-mail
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
                  placeholder="(11) 99999-9999 ou voce@email.com"
                  aria-invalid={Boolean(validationError && !validateContact(contact).valid)}
                  className="mt-2 w-full rounded-xl border border-hairline-strong bg-canvas px-4 py-3 text-[15px] text-ink placeholder:text-ink-muted/75 transition-colors focus:border-ink focus:outline-none"
                />
              </div>

              {/* Field 2: Device OS 2-button selector */}
              <div>
                <span
                  id={deviceLabelId}
                  className="block text-[13px] font-medium text-ink"
                >
                  Qual celular você usa?
                </span>
                <div
                  role="group"
                  aria-labelledby={deviceLabelId}
                  className="mt-2 grid grid-cols-2 gap-2.5"
                >
                  {DEVICE_OPTIONS.map((option) => {
                    const selected = deviceOs === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setDeviceOs(option);
                          if (validationError) setValidationError(null);
                          if (submitError) setSubmitError(null);
                        }}
                        className={`cursor-pointer rounded-xl border px-4 py-3 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                          selected
                            ? 'border-ink bg-ink text-canvas'
                            : 'border-hairline-strong bg-canvas text-ink hover:border-ink/50'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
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
                className="w-full cursor-pointer rounded-full bg-ink px-6 py-3.5 text-[15px] font-medium text-canvas transition-colors hover:bg-ink/90 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'submitting' ? 'Reservando...' : `Confirmar reserva — R$ ${PRICE_BRL}`}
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
