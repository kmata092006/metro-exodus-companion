import { useEffect, useRef, useState } from 'react';
import { computePercent } from '../store/progressStats';

interface NixieProgressBarProps {
  completed: number;
  total: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showCounter?: boolean;
  showPercent?: boolean;
  className?: string;
}

const SIZE_CLASS_MAP = {
  sm: 'h-1.5',
  md: 'h-2',
  lg: 'h-2.5',
} as const;

export function NixieProgressBar({
  completed,
  total,
  label,
  size = 'md',
  showCounter = true,
  showPercent = false,
  className = '',
}: NixieProgressBarProps) {
  const safeCompleted = Math.max(0, Math.min(completed, total || 0));
  const percent = computePercent(safeCompleted, total);
  const isComplete = total > 0 && safeCompleted >= total;

  const prevCompletedRef = useRef(safeCompleted);
  const [sheenActive, setSheenActive] = useState(false);

  useEffect(() => {
    if (prevCompletedRef.current !== safeCompleted) {
      prevCompletedRef.current = safeCompleted;
      setSheenActive(true);
      const timer = window.setTimeout(() => setSheenActive(false), 650);
      return () => window.clearTimeout(timer);
    }
  }, [safeCompleted]);

  return (
    <div className={`space-y-1.5 ${className}`}>
      {(label || showCounter || showPercent) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? (
            <span className="truncate font-medium text-[var(--text-secondary)]">
              {label}
            </span>
          ) : (
            <span />
          )}

          <div className="flex shrink-0 items-center gap-2">
            {showCounter && (
              <span
                className={`nixie-counter font-medium ${
                  isComplete
                    ? 'text-[var(--pill-suit-text)]'
                    : 'text-[var(--accent-nixie)]'
                }`}
              >
                {safeCompleted} / {total}
              </span>
            )}
            {showPercent && (
              <span className="nixie-counter text-[0.6875rem] text-[var(--text-muted)]">
                {percent}%
              </span>
            )}
          </div>
        </div>
      )}

      <div
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuenow={safeCompleted}
        aria-valuemin={0}
        aria-valuemax={total}
        className={`nixie-progress-track ${SIZE_CLASS_MAP[size]}`}
      >
        <div
          className={`nixie-progress-fill ${
            isComplete ? 'nixie-progress-fill--complete' : ''
          } ${sheenActive ? 'nixie-progress-fill--sheen' : ''}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
