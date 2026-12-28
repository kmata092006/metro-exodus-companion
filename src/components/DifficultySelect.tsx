import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

interface DifficultySelectProps {
  value: string;
  options: readonly string[];
  includeUnspecified?: boolean;
  onChange: (value: string) => void;
  ariaLabel?: string;
}

export function DifficultySelect({
  value,
  options,
  includeUnspecified = false,
  onChange,
  ariaLabel = 'Difficulty',
}: DifficultySelectProps) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey, true);
    };
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      if (prev) return false;
      const triggerEl = triggerRef.current;
      if (triggerEl) {
        const triggerRect = triggerEl.getBoundingClientRect();
        const triggerMidY = (triggerRect.top + triggerRect.bottom) / 2;
        const modalEl = triggerEl.closest<HTMLElement>(
          '[data-flashlight-modal="true"], .launcher-modal-panel, [role="dialog"]',
        );
        const midY = modalEl
          ? (() => {
              const modalRect = modalEl.getBoundingClientRect();
              return (modalRect.top + modalRect.bottom) / 2;
            })()
          : window.innerHeight / 2;
        setOpenUpward(triggerMidY > midY);
      } else {
        setOpenUpward(false);
      }
      return true;
    });
  };

  const allOptions = includeUnspecified ? ['', ...options] : [...options];
  const displayLabel = value || 'Unspecified';

  return (
    <div
      ref={rootRef}
      className="relative"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={handleToggle}
        className="input-glow-hover flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3 text-left text-xs leading-none text-[var(--text-primary)] focus-visible:outline-none"
      >
        <span className={value ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
          {displayLabel}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] ${
            open ? 'rotate-180 text-[var(--accent-nixie)]' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute right-0 left-0 z-30 max-h-52 overflow-y-auto rounded-lg border border-[var(--border-hover)] bg-[#14161b] p-1 shadow-[0_14px_32px_rgba(0,0,0,0.65)] ${
            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {allOptions.map((opt) => {
            const selected = opt === value;
            const label = opt || 'Unspecified';
            return (
              <li key={opt || '__unspecified__'} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs ${
                    selected
                      ? 'bg-[var(--pill-diary-bg)] font-medium text-[var(--pill-diary-text)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--pill-diary-text)]'
                  }`}
                >
                  <span>{label}</span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
