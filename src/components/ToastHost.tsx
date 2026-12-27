import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useProgressStore, type ToastVariant } from '../store/useProgressStore';

const VARIANT_META: Record<
  ToastVariant,
  { border: string; iconColor: string; Icon: typeof Info }
> = {
  info: {
    border: 'border-l-[var(--accent-nixie)]',
    iconColor: 'text-[var(--accent-nixie)]',
    Icon: Info,
  },
  success: {
    border: 'border-l-[var(--accent-completed)]',
    iconColor: 'text-[var(--accent-completed)]',
    Icon: CheckCircle2,
  },
  warning: {
    border: 'border-l-[var(--accent-rust)]',
    iconColor: 'text-[var(--accent-nixie)]',
    Icon: AlertTriangle,
  },
  error: {
    border: 'border-l-[var(--accent-missable)]',
    iconColor: 'text-[var(--accent-missable)]',
    Icon: AlertCircle,
  },
};

export function ToastHost() {
  const toasts = useProgressStore((s) => s.toasts);
  const dismissToast = useProgressStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-5 bottom-5 z-[60] flex w-full max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const { border, iconColor, Icon } = VARIANT_META[toast.variant];
        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className={`launcher-toast pointer-events-auto flex items-center gap-3 border-l-[3px] px-3.5 py-3 ${border}`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} strokeWidth={2} aria-hidden="true" />
            <p className="min-w-0 flex-1 text-xs font-medium leading-relaxed text-[var(--text-primary)]">
              {toast.message}
            </p>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  dismissToast(toast.id);
                }}
                className="launcher-control shrink-0 rounded-md border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--pill-diary-text)] hover:bg-[var(--accent-nixie)] hover:text-[#0E0F12]"
              >
                {toast.action.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="launcher-control flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
