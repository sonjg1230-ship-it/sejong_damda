import { useEffect, useRef, type ReactNode } from 'react';
import { CloseIcon } from './Icons';

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  kicker: string;
  title: string;
  titleId: string;
  descId?: string;
  children: ReactNode;
  scrollKey?: string;
}

export function ModalShell({
  open,
  onClose,
  kicker,
  title,
  titleId,
  descId,
  children,
  scrollKey,
}: ModalShellProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add('overflow-hidden');
    document.body.classList.add('overflow-hidden');

    const focusTimer = window.setTimeout(() => {
      const sheet = sheetRef.current;
      if (!sheet) return;
      const first =
        sheet.querySelector<HTMLElement>('[data-autofocus]') ||
        sheet.querySelector<HTMLElement>(
          'input:not([type=hidden]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([data-modal-close]):not([disabled])',
        ) ||
        sheet.querySelector<HTMLElement>('[data-modal-close]');
      first?.focus({ preventScroll: true });
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      const focusables = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);

      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.documentElement.classList.remove('overflow-hidden');
      document.body.classList.remove('overflow-hidden');
      if (previousFocusRef.current && document.contains(previousFocusRef.current)) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open && sheetRef.current && scrollKey) {
      sheetRef.current.scrollTop = 0;
    }
  }, [open, scrollKey]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-5">
      <div
        className="animate-modal-fade absolute inset-0 bg-[#161E19]/55 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="animate-modal-pop relative max-h-[93dvh] w-full overflow-y-auto overscroll-contain rounded-t-[24px] bg-white pb-[env(safe-area-inset-bottom)] shadow-card-hover sm:max-h-[min(90dvh,940px)] sm:w-[min(560px,100%)] sm:rounded-[24px] sm:pb-0"
      >
        <div className="sticky top-0 z-3 flex items-start gap-3 border-b border-line bg-white py-4 pr-14 pl-5 sm:py-5 sm:pr-15 sm:pl-6">
          <div>
            <div className="text-[11.5px] font-extrabold tracking-[0.02em] text-terra-2">
              {kicker}
            </div>
            <h2
              id={titleId}
              className="mt-0.5 text-[19px] font-extrabold leading-[1.3] tracking-[-0.04em] text-ink sm:text-[21px]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            data-modal-close
            onClick={onClose}
            aria-label="닫기"
            className="absolute top-3.5 right-3.5 grid h-10 w-10 place-items-center rounded-full border border-line bg-cream text-ink-2 transition-colors hover:bg-cream-2 hover:text-ink cursor-pointer"
          >
            <CloseIcon />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
