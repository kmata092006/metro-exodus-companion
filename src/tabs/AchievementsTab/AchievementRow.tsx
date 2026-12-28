import { useEffect, useRef, useState } from 'react';
import { Check, EyeOff, Trophy } from 'lucide-react';
import { CategoryPill } from '../../components/CategoryPill';
import type { Achievement } from '../../types';

interface AchievementRowProps {
  achievement: Achievement;
  locationLabel: string;
  unlocked: boolean;
  maskHiddenDetails: boolean;
  onToggle: (achievementId: string) => void;
}

export function AchievementRow({
  achievement,
  locationLabel,
  unlocked,
  maskHiddenDetails,
  onToggle,
}: AchievementRowProps) {
  const isDlc = achievement.segment === 'dlc';
  const isNgPlus = achievement.achievementGroup === 'ng_plus';
  const shouldMask = Boolean(achievement.isHidden && maskHiddenDetails && !unlocked);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const prevUnlockedRef = useRef(unlocked);

  useEffect(() => {
    if (!prevUnlockedRef.current && unlocked) {
      setJustUnlocked(true);
      const timer = window.setTimeout(() => setJustUnlocked(false), 240);
      prevUnlockedRef.current = unlocked;
      return () => window.clearTimeout(timer);
    }
    prevUnlockedRef.current = unlocked;
  }, [unlocked]);

  return (
    <div
      role="checkbox"
      aria-checked={unlocked}
      tabIndex={0}
      onClick={() => onToggle(achievement.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle(achievement.id);
        }
      }}
      className={`dossier-card-interactive group flex cursor-pointer items-start gap-3.5 p-3.5 sm:p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)] ${
        unlocked
          ? 'border-[var(--pill-suit-border)]/70 bg-[var(--pill-suit-bg)]/15'
          : ''
      }`}
    >
      {/* Tactical Olive Trophy / Check Indicator */}
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
          unlocked
            ? 'border-[var(--accent-completed)] bg-[var(--accent-completed)] text-[#081209] shadow-[0_0_12px_rgba(78,159,88,0.4)]'
            : 'border-[var(--border-hover)] bg-[var(--bg-sidebar)] text-[var(--text-muted)] group-hover:border-[var(--accent-nixie)] group-hover:text-[var(--accent-nixie)]'
        } ${justUnlocked ? 'check-pop-active' : ''}`}
      >
        {unlocked ? (
          <Check className="h-4 w-4" strokeWidth={3} />
        ) : (
          <Trophy className="h-4 w-4" strokeWidth={2} />
        )}
      </span>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`text-sm font-semibold sm:text-[0.9375rem] ${
              unlocked
                ? 'text-[var(--pill-suit-text)]'
                : 'interactive-label-hover text-[var(--text-primary)]'
            }`}
          >
            {achievement.name}
          </span>

          {/* Segment / Group Pill */}
          {isNgPlus ? (
            <span className="inline-flex items-center rounded-full border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-[var(--pill-diary-text)]">
              NG+
            </span>
          ) : isDlc ? (
            <CategoryPill variant="dlc" className="py-0.5 text-[0.6875rem]" />
          ) : (
            <span className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-2 py-0.5 font-mono text-[0.6875rem] text-[var(--text-secondary)]">
              Base Game
            </span>
          )}

          {/* Location Pill */}
          <span className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-2 py-0.5 font-mono text-[0.6875rem] text-[var(--text-muted)]">
            {locationLabel}
          </span>

          {/* Hidden Pill */}
          {achievement.isHidden && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--pill-sheet-border)] bg-[var(--pill-sheet-bg)] px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-[var(--pill-sheet-text)]">
              <EyeOff className="h-3 w-3 shrink-0" aria-hidden="true" />
              Hidden
            </span>
          )}

          {/* Missable Pill */}
          {achievement.isMissable && (
            <CategoryPill variant="missable" className="py-0.5 text-[0.6875rem]" />
          )}
        </div>

        <p
          className={`mt-1 text-xs leading-relaxed sm:text-[0.8125rem] ${
            shouldMask
              ? 'italic text-[var(--text-muted)]'
              : unlocked
                ? 'text-[var(--text-secondary)]'
                : 'text-[var(--text-secondary)]'
          }`}
        >
          {shouldMask
            ? 'Hidden achievement details masked — disable "Mask Hidden" above or unlock to reveal.'
            : achievement.description}
        </p>
      </div>
    </div>
  );
}
