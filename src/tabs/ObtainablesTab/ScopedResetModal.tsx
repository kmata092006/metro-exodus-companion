import { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';

interface ScopedResetModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ScopedResetModal({
  open,
  title,
  description,
  confirmLabel,
  onCancel,
  onConfirm,
}: ScopedResetModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
      className="launcher-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        data-flashlight-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="launcher-modal-panel w-full max-w-md p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] text-[var(--pill-missable-text)]">
              <RotateCcw className="h-4 w-4" strokeWidth={2} />
            </span>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="launcher-control flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="launcher-control min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="launcher-control min-h-[38px] rounded-lg bg-[var(--accent-missable)] px-4 text-xs font-semibold text-white hover:brightness-110"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
