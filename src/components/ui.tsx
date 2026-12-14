import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

/** Khoá cuộn trang khi có overlay mở (đếm số overlay để lồng nhau không lỗi). */
let lockCount = 0;
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    lockCount++;
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${sbw}px`;
    return () => {
      lockCount--;
      if (lockCount === 0) {
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
      }
    };
  }, [active]);
}

/** Esc để đóng + đưa focus vào panel + bẫy Tab trong panel + trả focus khi đóng. */
export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const panel = ref.current;
    panel?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key === 'Tab' && panel) {
        const els = panel.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),textarea,select,[tabindex]:not([tabindex="-1"])');
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open]);

  return ref;
}

export function Modal({
  open,
  onClose,
  label,
  children,
  className = 'max-w-3xl',
  dismissable = true,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
  dismissable?: boolean;
}) {
  const ref = useDialog(open, dismissable ? onClose : () => {});
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-carbon/70 p-0 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
      onMouseDown={(e) => dismissable && e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`relative w-full overflow-hidden rounded-t-2xl bg-white shadow-lift animate-slide-up focus:outline-none sm:my-auto sm:rounded-2xl ${className}`}
      >
        {dismissable && (
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="absolute right-3 top-3 z-20 grid size-9 place-items-center rounded-xl bg-carbon/80 text-white transition hover:bg-flame"
          >
            <X className="size-5" />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

export function Stars({ value, className = '' }: { value: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} trên 5 sao`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="size-3.5" aria-hidden>
          <path
            d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"
            fill={i < Math.round(value) ? '#FF4D00' : '#CBD5E1'}
          />
        </svg>
      ))}
    </span>
  );
}

export function QtyStepper({ value, onChange, min = 1, small = false }: { value: number; onChange: (v: number) => void; min?: number; small?: boolean }) {
  const s = small ? 'size-7' : 'size-9';
  return (
    <div className="inline-flex items-center rounded-lg border border-line bg-court">
      <button type="button" aria-label="Giảm" onClick={() => onChange(value - 1)} disabled={value <= min && min > 0} className={`${s} grid place-items-center font-extrabold hover:bg-line disabled:opacity-40 rounded-l-lg`}>
        −
      </button>
      <span className={`${small ? 'w-7 text-xs' : 'w-9 text-sm'} text-center font-extrabold tabular-nums`} aria-live="polite">
        {value}
      </span>
      <button type="button" aria-label="Tăng" onClick={() => onChange(value + 1)} disabled={value >= 99} className={`${s} grid place-items-center font-extrabold hover:bg-line disabled:opacity-40 rounded-r-lg`}>
        +
      </button>
    </div>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <a href="#top" className="group flex items-center gap-2.5" aria-label="SPACE JUMP – về đầu trang">
      <span className="grid size-10 place-items-center rounded-xl bg-flame text-white transition group-hover:rotate-[-6deg]">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 17C6.5 9.5 13 6 20 8" />
          <circle cx="18.5" cy="9.5" r="2.5" fill="currentColor" stroke="none" />
          <path d="M13 15h7M14.5 15l1 5h2l1-5" />
        </svg>
      </span>
      <span className="leading-none">
        <span className={`block font-display text-2xl font-bold uppercase italic tracking-tight ${dark ? 'text-white' : 'text-carbon'}`}>Space Jump</span>
        <span className={`mt-0.5 block whitespace-nowrap text-[8px] sm:text-[9px] font-extrabold uppercase tracking-[0.2em] sm:tracking-[0.24em] ${dark ? 'text-slate-400' : 'text-muted'}`}>Pro court performance</span>
      </span>
    </a>
  );
}
