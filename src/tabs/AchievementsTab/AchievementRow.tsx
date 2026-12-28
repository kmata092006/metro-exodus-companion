import { useEffect, useRef, useState } from 'react';
import {
  Check,
  EyeOff,
  MessageSquarePlus,
  Minus,
  PencilLine,
  Plus,
  Trophy,
  X,
} from 'lucide-react';
import { CategoryPill } from '../../components/CategoryPill';
import { computePercent } from '../../store/progressStats';
import type { Achievement, AchievementLocationGroup } from '../../types';

const LOCATION_PILL_CLASSES: Record<AchievementLocationGroup, string> = {
  general: 'border-slate-400/35 bg-slate-500/15 text-slate-300',
  moscow: 'border-blue-400/35 bg-blue-500/15 text-blue-300',
  'the-volga': 'border-cyan-400/35 bg-cyan-500/15 text-cyan-300',
  yamantau: 'border-rose-400/35 bg-rose-500/15 text-rose-300',
  'the-caspian': 'border-yellow-400/35 bg-yellow-500/15 text-yellow-300',
  'aurora-summer': 'border-lime-400/35 bg-lime-500/15 text-lime-300',
  'the-taiga': 'border-green-400/35 bg-green-500/15 text-green-300',
  'the-dead-city': 'border-indigo-400/35 bg-indigo-500/15 text-indigo-300',
  'ng-plus': 'border-orange-400/35 bg-orange-500/15 text-orange-300',
  'the-two-colonels': 'border-sky-400/35 bg-sky-500/15 text-sky-300',
  'sams-story': 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
};

interface AchievementRowProps {
  achievement: Achievement;
  locationLabel: string;
  unlocked: boolean;
  progress: number;
  note: string;
  maskHiddenDetails: boolean;
  onToggle: (achievementId: string) => void;
  onProgressChange: (achievementId: string, value: number, maxProgress: number) => void;
  onNoteChange: (achievementId: string, note: string) => void;
}

export function AchievementRow({
  achievement,
  locationLabel,
  unlocked,
  progress,
  note,
  maskHiddenDetails,
  onToggle,
  onProgressChange,
  onNoteChange,
}: AchievementRowProps) {
  const isDlc = achievement.segment === 'dlc';
  const isNgPlus = achievement.achievementGroup === 'ng_plus';
  const shouldMask = Boolean(achievement.isHidden && maskHiddenDetails && !unlocked);
  const maxProgress = achievement.maxProgress;
  const hasCounter = typeof maxProgress === 'number' && maxProgress > 0;
  const clampedProgress = hasCounter
    ? Math.max(0, Math.min(maxProgress, unlocked ? Math.max(progress, 0) : progress))
    : 0;
  const progressPct = hasCounter ? computePercent(clampedProgress, maxProgress) : 0;

  const hasNote = note.trim().length > 0;
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [draftNote, setDraftNote] = useState('');
  const noteInputRef = useRef<HTMLInputElement>(null);

  const [justUnlocked, setJustUnlocked] = useState(false);
  const prevUnlockedRef = useRef(unlocked);

  const [isDraggingBar, setIsDraggingBar] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(clampedProgress);
  progressRef.current = clampedProgress;
  const holdDelayRef = useRef<number | null>(null);
  const repeatTimerRef = useRef<number | null>(null);

  const stopHoldRepeat = () => {
    if (holdDelayRef.current !== null) {
      window.clearTimeout(holdDelayRef.current);
      holdDelayRef.current = null;
    }
    if (repeatTimerRef.current !== null) {
      window.clearInterval(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopHoldRepeat();
  }, []);

  const startHoldRepeat = (direction: -1 | 1) => {
    if (!hasCounter) return;
    stopHoldRepeat();

    const applyDelta = (step: number) => {
      const next = Math.max(0, Math.min(maxProgress, progressRef.current + direction * step));
      if (next !== progressRef.current) {
        progressRef.current = next;
        onProgressChange(achievement.id, next, maxProgress);
      }
      if ((direction === -1 && next <= 0) || (direction === 1 && next >= maxProgress)) {
        stopHoldRepeat();
      }
    };

    // Immediate 1-step on initial press
    applyDelta(1);

    const intervalMs = maxProgress <= 25 ? 110 : maxProgress <= 100 ? 55 : 35;
    const holdStartAt = Date.now();

    holdDelayRef.current = window.setTimeout(() => {
      repeatTimerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - holdStartAt;
        let step = 1;
        if (maxProgress > 100) {
          step = elapsed > 1100 ? 6 : elapsed > 650 ? 3 : 2;
        } else if (maxProgress > 25) {
          step = elapsed > 1000 ? 2 : 1;
        }
        applyDelta(step);
      }, intervalMs);
    }, 280);
  };

  const updateFromClientX = (clientX: number) => {
    if (!hasCounter || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const nextVal = Math.round(ratio * maxProgress);
    if (nextVal !== progressRef.current) {
      progressRef.current = nextVal;
      onProgressChange(achievement.id, nextVal, maxProgress);
    }
  };

  useEffect(() => {
    if (!prevUnlockedRef.current && unlocked) {
      setJustUnlocked(true);
      const timer = window.setTimeout(() => setJustUnlocked(false), 240);
      prevUnlockedRef.current = unlocked;
      return () => window.clearTimeout(timer);
    }
    prevUnlockedRef.current = unlocked;
  }, [unlocked]);

  const closeNoteEditor = () => {
    setIsEditingNote(false);
    setDraftNote('');
  };

  const commitNoteDraft = () => {
    onNoteChange(achievement.id, draftNote.trim());
    closeNoteEditor();
  };

  const handleToggleNote = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isEditingNote) {
      closeNoteEditor();
      return;
    }
    setDraftNote(note);
    setIsEditingNote(true);
    requestAnimationFrame(() => noteInputRef.current?.focus());
  };

  const handleNoteKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      e.preventDefault();
      commitNoteDraft();
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeNoteEditor();
      e.currentTarget.blur();
    }
  };

  const handleNoteBlur = () => {
    if (draftNote.trim() === '') {
      closeNoteEditor();
    }
  };

  const handleCounterInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!hasCounter) return;
    const raw = e.target.value.trim();
    if (raw === '') {
      onProgressChange(achievement.id, 0, maxProgress);
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      onProgressChange(achievement.id, parsed, maxProgress);
    }
  };

  return (
    <div
      role="checkbox"
      aria-checked={unlocked}
      tabIndex={0}
      onClick={() => onToggle(achievement.id)}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return;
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
      {/* Tactical Olive Trophy / Check Indicator (Preserved) */}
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

      {/* Left Content Column */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {achievement.index !== undefined && (
            <span className="nixie-counter text-xs text-[var(--text-muted)]">
              #{String(achievement.index).padStart(2, '0')}
            </span>
          )}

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
            <span className="inline-flex items-center rounded-md border border-orange-400/35 bg-orange-500/15 px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-orange-300">
              NG+
            </span>
          ) : isDlc ? (
            <CategoryPill variant="dlc" className="py-0.5 text-[0.6875rem]" />
          ) : (
            <span className="inline-flex items-center rounded-md border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-amber-300">
              Base Game
            </span>
          )}

          {/* Location Pill */}
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[0.6875rem] font-medium ${
              LOCATION_PILL_CLASSES[achievement.locationGroup ?? 'general']
            }`}
          >
            {locationLabel}
          </span>

          {/* Hidden Pill */}
          {achievement.isHidden && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[var(--pill-sheet-border)] bg-[var(--pill-sheet-bg)] px-2 py-0.5 font-mono text-[0.6875rem] font-medium uppercase tracking-wide text-[var(--pill-sheet-text)]">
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
            shouldMask ? 'italic text-[var(--text-muted)]' : 'text-[var(--text-secondary)]'
          }`}
        >
          {shouldMask
            ? 'Hidden achievement details masked — disable "Mask Hidden" above or unlock to reveal.'
            : achievement.description}
        </p>

        {/* Inline Progress Counter + Draggable Mini Progress Bar (7 Steam-Tracked Counter Achievements) */}
        {hasCounter && !shouldMask && (
          <div
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            className="mt-2.5 flex flex-wrap items-center gap-3"
          >
            <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] p-0.5">
              <button
                type="button"
                aria-label={`Decrease ${achievement.name} counter`}
                disabled={clampedProgress <= 0}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  if (e.button !== 0 || clampedProgress <= 0) return;
                  e.preventDefault();
                  startHoldRepeat(-1);
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  stopHoldRepeat();
                }}
                onPointerLeave={stopHoldRepeat}
                onPointerCancel={stopHoldRepeat}
                onBlur={stopHoldRepeat}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    onProgressChange(achievement.id, clampedProgress - 1, maxProgress);
                  }
                }}
                className="flex h-6 w-6 cursor-pointer select-none items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Minus className="h-3 w-3" strokeWidth={2.5} />
              </button>
              <input
                type="number"
                min={0}
                max={maxProgress}
                value={clampedProgress}
                onChange={handleCounterInput}
                aria-label={`${achievement.name} progress value`}
                className="nixie-counter h-6 w-12 rounded bg-transparent text-center text-xs font-semibold text-[var(--text-primary)] focus:bg-[var(--bg-sidebar)] focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label={`Increase ${achievement.name} counter`}
                disabled={clampedProgress >= maxProgress}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  if (e.button !== 0 || clampedProgress >= maxProgress) return;
                  e.preventDefault();
                  startHoldRepeat(1);
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  stopHoldRepeat();
                }}
                onPointerLeave={stopHoldRepeat}
                onPointerCancel={stopHoldRepeat}
                onBlur={stopHoldRepeat}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    onProgressChange(achievement.id, clampedProgress + 1, maxProgress);
                  }
                }}
                className="flex h-6 w-6 cursor-pointer select-none items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Plus className="h-3 w-3" strokeWidth={2.5} />
              </button>
            </div>

            <div className="flex min-w-[160px] max-w-[260px] flex-1 items-center gap-2.5">
              <div
                ref={trackRef}
                role="slider"
                aria-label={`${achievement.name} progress scrubber`}
                aria-valuemin={0}
                aria-valuemax={maxProgress}
                aria-valuenow={clampedProgress}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  if (e.button !== 0) return;
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setIsDraggingBar(true);
                  updateFromClientX(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (!isDraggingBar) return;
                  e.stopPropagation();
                  updateFromClientX(e.clientX);
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  if (isDraggingBar) {
                    setIsDraggingBar(false);
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                  }
                }}
                onPointerCancel={(e) => {
                  e.stopPropagation();
                  setIsDraggingBar(false);
                }}
                className={`group/bar relative flex h-5 flex-1 touch-none select-none items-center ${
                  isDraggingBar ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <div className="h-1.5 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[#111318]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${progressPct}%`,
                      background:
                        unlocked || clampedProgress >= maxProgress
                          ? 'var(--gradient-completed)'
                          : 'var(--gradient-nixie)',
                    }}
                  />
                </div>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${
                    unlocked || clampedProgress >= maxProgress
                      ? isDraggingBar
                        ? 'border-[var(--accent-completed)] bg-[var(--accent-completed)] shadow-[0_0_8px_rgba(78,159,88,0.65)]'
                        : 'border-[var(--accent-completed)] bg-[#14161b]'
                      : isDraggingBar
                        ? 'border-[var(--accent-nixie)] bg-[var(--accent-nixie)] shadow-[0_0_8px_rgba(229,154,60,0.65)]'
                        : 'border-[var(--accent-nixie)] bg-[#14161b]'
                  } ${isDraggingBar ? 'opacity-100' : 'opacity-0 group-hover/bar:opacity-100'}`}
                  style={{ left: `${progressPct}%` }}
                />
              </div>
              <span
                className={`nixie-counter shrink-0 text-[0.6875rem] font-medium ${
                  unlocked || clampedProgress >= maxProgress
                    ? 'text-[var(--pill-suit-text)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {clampedProgress} / {maxProgress}
              </span>
            </div>
          </div>
        )}

        {/* Collapsed Personal Note */}
        {!isEditingNote && hasNote && (
          <p className="mt-1.5 break-words text-xs italic leading-relaxed text-[var(--text-muted)] sm:text-[0.8125rem]">
            <span className="font-medium text-[var(--text-muted)]">Note:</span> {note}
          </p>
        )}

        {/* Inline Personal Note Editor */}
        {isEditingNote && (
          <div
            className="mt-2"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <input
              ref={noteInputRef}
              type="text"
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              onKeyDown={handleNoteKeyDown}
              onBlur={handleNoteBlur}
              placeholder="Add personal note…  Enter to save · Esc to cancel"
              aria-label={`Personal note for ${achievement.name}`}
              className="h-9 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-nixie)] focus:outline-none sm:text-[0.8125rem]"
            />
          </div>
        )}
      </div>

      {/* Right Actions Column (Notes) */}
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={handleToggleNote}
          className={`launcher-control inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-md border px-2 py-1 font-mono text-[0.6875rem] ${
            hasNote
              ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
              : 'border-transparent text-[var(--text-muted)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
          }`}
        >
          {hasNote ? (
            <PencilLine className="h-3 w-3 shrink-0" strokeWidth={2} />
          ) : (
            <MessageSquarePlus className="h-3 w-3 shrink-0" strokeWidth={2} />
          )}
          <span>{hasNote ? 'Edit Note' : '+ Note'}</span>
        </button>

        {hasNote && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNoteChange(achievement.id, '');
              setDraftNote('');
              setIsEditingNote(false);
            }}
            aria-label={`Delete note for ${achievement.name}`}
            className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[0.6875rem] text-[var(--pill-missable-text)] hover:bg-[var(--pill-missable-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]"
          >
            <X className="h-3 w-3 shrink-0" strokeWidth={2.25} />
            <span>Delete Note</span>
          </button>
        )}
      </div>
    </div>
  );
}
