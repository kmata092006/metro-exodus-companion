import { useEffect, useRef, useState } from 'react';
import { Check, MapPin, MessageSquarePlus, PencilLine, X } from 'lucide-react';
import { CategoryPill } from '../../components/CategoryPill';
import { useProgressStore } from '../../store/useProgressStore';
import type { ObtainableItem } from '../../types';

interface ObtainableRowProps {
  item: ObtainableItem;
  obtained: boolean;
  note: string;
  mapId?: string;
  showIndex?: boolean;
  badgeMode?: 'category' | 'slot';
  showWeaponPill?: boolean;
  highlighted?: boolean;
  onToggle: (itemId: string) => void;
  onNoteChange: (itemId: string, note: string) => void;
  onLocateOnMap?: (mapId: string, pinId: string) => void;
}

const DANGER_TAGS = new Set(['Missable', 'Switch Required', 'Key Needed', 'Tripwires']);
const HIGHLIGHT_TAGS = new Set(['Rare Mod', 'Night Hunter Stash', 'Special Mod']);
const ACHIEVEMENT_TAGS = new Set([
  'Friend of the Crew',
  'Moral Point',
  'Old World Pictures',
  'Librarian',
  'The Whole Picture',
  'Great Owl',
  'Music Lover',
  'Dressed for Success',
  'Lord of War',
]);

function getTagBadgeClasses(tag: string): string {
  if (DANGER_TAGS.has(tag)) {
    return 'border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] text-[var(--pill-missable-text)]';
  }
  if (ACHIEVEMENT_TAGS.has(tag)) {
    return 'border-[var(--pill-suit-border)] bg-[var(--pill-suit-bg)] text-[var(--pill-suit-text)]';
  }
  if (HIGHLIGHT_TAGS.has(tag)) {
    return 'border-[var(--pill-stash-border)] bg-[var(--pill-stash-bg)] text-[var(--pill-stash-text)]';
  }
  return 'border-[var(--border-hairline)] bg-[var(--bg-chrome)] text-[var(--text-secondary)]';
}

function getSlotBadgeClasses(item: ObtainableItem): string {
  if (item.category === 'suit_upgrade') {
    return item.chapterId === 'sams-story'
      ? 'border-[var(--pill-sheet-border)] bg-[var(--pill-sheet-bg)] text-[var(--pill-sheet-text)]'
      : 'border-[var(--pill-suit-border)] bg-[var(--pill-suit-bg)] text-[var(--pill-suit-text)]';
  }
  if (item.category === 'base_weapon') {
    return 'border-[var(--pill-base-weapon-border)] bg-[var(--pill-base-weapon-bg)] text-[var(--pill-base-weapon-text)]';
  }
  return 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]';
}

export function ObtainableRow({
  item,
  obtained,
  note,
  mapId,
  showIndex = false,
  badgeMode = 'category',
  showWeaponPill = false,
  highlighted = false,
  onToggle,
  onNoteChange,
  onLocateOnMap,
}: ObtainableRowProps) {
  const hasNote = note.trim().length > 0;
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const [isEditing, setIsEditing] = useState(false);
  const [draftNote, setDraftNote] = useState('');
  const [justChecked, setJustChecked] = useState(false);
  const prevObtainedRef = useRef(obtained);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!prevObtainedRef.current && obtained) {
      setJustChecked(true);
      const timer = window.setTimeout(() => setJustChecked(false), 240);
      prevObtainedRef.current = obtained;
      return () => window.clearTimeout(timer);
    }
    prevObtainedRef.current = obtained;
  }, [obtained]);

  // Profile switch: discard unapplied draft and close the textbox.
  useEffect(() => {
    setIsEditing(false);
    setDraftNote('');
  }, [activeProfileId]);

  const closeEditor = () => {
    setIsEditing(false);
    setDraftNote('');
  };

  const commitDraft = () => {
    onNoteChange(item.id, draftNote.trim());
    closeEditor();
  };

  const handleNoteKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      e.preventDefault();
      commitDraft();
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeEditor();
      e.currentTarget.blur();
    }
  };

  const handleNoteBlur = () => {
    if (draftNote.trim() === '') {
      closeEditor();
    }
  };

  const handleRowKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle(item.id);
    }
  };

  const handleToggleNote = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isEditing) {
      closeEditor();
      return;
    }
    setDraftNote(note);
    setIsEditing(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleLocate = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (mapId && item.pinId && onLocateOnMap) {
      onLocateOnMap(mapId, item.pinId);
    }
  };

  const canLocate = Boolean(mapId && item.pinId && onLocateOnMap);

  return (
    <div
      id={`obtainable-row-${item.id}`}
      role="checkbox"
      aria-checked={obtained}
      tabIndex={0}
      onClick={() => onToggle(item.id)}
      onKeyDown={handleRowKeyDown}
      className={`group cursor-pointer px-4 py-3.5 sm:px-5 ${
        highlighted
          ? 'bg-[var(--pill-diary-bg)]/35 ring-2 ring-inset ring-[var(--accent-nixie)] shadow-[inset_0_0_24px_rgba(229,154,60,0.18)]'
          : obtained
            ? 'bg-[#101216]/75 hover:bg-[#15181e]'
            : 'hover:bg-[var(--bg-card-hover)]/70'
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Custom Animated Checkbox */}
        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
            obtained
              ? 'border-[var(--accent-completed)] bg-[var(--accent-completed)] text-white shadow-[0_0_8px_rgba(78,159,88,0.35)]'
              : 'border-[var(--border-hover)] bg-[var(--bg-chrome)] group-hover:border-[var(--accent-nixie)]'
          } ${justChecked ? 'check-pop-active' : ''}`}
        >
          {obtained && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
        </span>

        {/* Left Content Column */}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {showIndex && (
              <span className="nixie-counter text-xs text-[var(--text-muted)]">
                #{String(item.checklistIndex).padStart(2, '0')}
              </span>
            )}

            <span
              className={`text-sm font-medium sm:text-[0.9375rem] ${
                obtained
                  ? 'text-[var(--text-muted)] line-through'
                  : 'interactive-label-hover text-[var(--text-primary)]'
              }`}
            >
              {item.name}
            </span>

            {badgeMode === 'slot' && item.slot ? (
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[0.6875rem] font-medium ${getSlotBadgeClasses(item)}`}
              >
                {item.slot}
              </span>
            ) : (
              <CategoryPill
                variant={item.category}
                className="py-0.5 text-[0.6875rem]"
              />
            )}

            {showWeaponPill && item.weapon && (
              <span className="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-2 py-0.5 font-mono text-[0.6875rem] text-[var(--text-secondary)]">
                {item.weapon}
              </span>
            )}

            {item.tag && (
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[0.6875rem] font-medium ${getTagBadgeClasses(item.tag)}`}
              >
                {item.tag}
              </span>
            )}
          </div>

          <p
            className={`mt-1 text-xs leading-relaxed sm:text-[0.8125rem] ${
              obtained
                ? 'text-[#5b6270] line-through'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {item.description}
          </p>

          {!isEditing && hasNote && (
            <p className="mt-1.5 break-words text-xs italic leading-relaxed text-[var(--text-muted)] sm:text-[0.8125rem]">
              <span className="font-medium text-[var(--text-muted)]">Note:</span> {note}
            </p>
          )}

          {isEditing && (
            <div
              className="mt-2"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <input
                ref={inputRef}
                type="text"
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                onKeyDown={handleNoteKeyDown}
                onBlur={handleNoteBlur}
                placeholder="Add personal note…  Enter to save · Esc to cancel"
                aria-label={`Personal note for ${item.name}`}
                className="h-9 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-nixie)] focus:outline-none sm:text-[0.8125rem]"
              />
            </div>
          )}
        </div>

        {/* Right Actions Column */}
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <div className="flex items-center gap-1.5">
            {canLocate && (
              <button
                type="button"
                onClick={handleLocate}
                aria-label={`Locate ${item.name} on map`}
                className="launcher-control action-pop inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-md border border-[var(--pill-postcard-border)] bg-[var(--pill-postcard-bg)] px-2 py-1 font-mono text-[0.6875rem] font-medium text-[var(--pill-postcard-text)] hover:brightness-110"
              >
                <MapPin className="action-icon-lift h-3 w-3 shrink-0" strokeWidth={2.25} />
                <span>Locate on Map</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleNote}
              className={`launcher-control inline-flex min-h-[28px] items-center gap-1 rounded-md border px-2 py-1 font-mono text-[0.6875rem] ${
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
          </div>

          {hasNote && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNoteChange(item.id, '');
                setDraftNote('');
                setIsEditing(false);
              }}
              aria-label={`Delete note for ${item.name}`}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[0.6875rem] text-[var(--pill-missable-text)] hover:bg-[var(--pill-missable-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]"
            >
              <X className="h-3 w-3 shrink-0" strokeWidth={2.25} />
              <span>Delete Note</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
