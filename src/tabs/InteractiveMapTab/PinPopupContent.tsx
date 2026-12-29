import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  MessageSquarePlus,
  PencilLine,
  X,
} from 'lucide-react';
import { CategoryPill } from '../../components/CategoryPill';
import { useProgressStore } from '../../store/useProgressStore';
import type { MapPin, ObtainableItem } from '../../types';

interface PinPopupContentProps {
  pin: MapPin;
  linkedItems: ObtainableItem[];
  obtainedItems: Record<string, boolean>;
  itemNotes: Record<string, string>;
  onToggleItem: (itemId: string) => void;
  onNoteChange: (itemId: string, note: string) => void;
  onInspectItem: (itemId: string, checklistGroup: 'collectibles' | 'gear-mods') => void;
}

export function PinPopupContent({
  pin,
  linkedItems,
  obtainedItems,
  itemNotes,
  onToggleItem,
  onNoteChange,
  onInspectItem,
}: PinPopupContentProps) {
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditingItemId(null);
    setDraftNote('');
  }, [activeProfileId, pin.id]);

  const closeEditor = () => {
    setEditingItemId(null);
    setDraftNote('');
  };

  const commitDraft = (itemId: string) => {
    onNoteChange(itemId, draftNote.trim());
    closeEditor();
  };

  const isBundled = linkedItems.length > 1;
  const completedCount = linkedItems.filter((item) => Boolean(obtainedItems[item.id])).length;
  const allComplete = linkedItems.length > 0 && completedCount === linkedItems.length;

  const uniqueCategories = Array.from(new Set(linkedItems.map((i) => i.category)));
  if (uniqueCategories.length === 0) {
    uniqueCategories.push(pin.category);
  }

  return (
    <div
      className="w-[304px] max-w-[324px] p-3.5 text-[var(--text-primary)]"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="pr-6">
        <h3 className="text-sm font-semibold leading-snug text-[var(--text-primary)]">
          {pin.title}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {uniqueCategories.map((cat) => (
            <CategoryPill key={cat} variant={cat} className="py-0.5 text-[0.6875rem]" />
          ))}

          {isBundled && (
            <span
              className={`nixie-counter inline-flex items-center rounded-full border px-2 py-0.5 text-[0.6875rem] font-semibold ${
                allComplete
                  ? 'border-[var(--pill-suit-border)] bg-[var(--pill-suit-bg)] text-[var(--pill-suit-text)]'
                  : 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
              }`}
            >
              {completedCount} / {linkedItems.length} obtained
            </span>
          )}
        </div>
      </div>

      {/* Linked Item Interactive Checklists */}
      <div className="mt-3 max-h-[300px] space-y-2 overflow-y-auto pr-0.5">
        {linkedItems.map((item) => {
          const isObtained = Boolean(obtainedItems[item.id]);
          const note = itemNotes[item.id] ?? '';
          const hasNote = note.trim().length > 0;
          const isEditing = editingItemId === item.id;
          const isMissable = item.tag === 'Missable' || Boolean(item.missableNote);
          const inspectLabel =
            item.checklistGroup === 'collectibles'
              ? 'See on Collectibles'
              : 'See on Gear & Mods';

          return (
            <div
              key={item.id}
              onClick={(e) => e.stopPropagation()}
              className={`rounded-lg border p-2.5 ${
                isObtained
                  ? 'border-[var(--pill-suit-border)]/45 bg-[var(--pill-suit-bg)]/25'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)]'
              }`}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={isObtained}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleItem(item.id);
                }}
                className="flex w-full items-start gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    isObtained
                      ? 'border-[var(--accent-completed)] bg-[var(--accent-completed)] text-[#0a120b]'
                      : 'border-[var(--border-hover)] bg-[var(--bg-chrome)]'
                  }`}
                >
                  {isObtained && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>

                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-xs font-semibold leading-snug ${
                      isObtained
                        ? 'text-[var(--text-muted)] line-through'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {item.name}
                  </span>

                  {/* Slot / Weapon / Missable Tag Badges */}
                  {(item.slot || item.weapon || item.tag || isMissable) && (
                    <span className="mt-1 flex flex-wrap items-center gap-1">
                      {item.slot && (
                        <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono text-[0.625rem] text-[var(--text-secondary)]">
                          {item.slot}
                        </span>
                      )}
                      {item.weapon && (
                        <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono text-[0.625rem] text-[var(--pill-weapon-text)]">
                          {item.weapon}
                        </span>
                      )}
                      {isMissable ? (
                        <span className="inline-flex items-center gap-0.5 rounded border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] px-1.5 py-0.5 font-mono text-[0.625rem] font-medium text-[var(--pill-missable-text)]">
                          <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
                          Missable
                        </span>
                      ) : item.tag ? (
                        <span className="rounded border border-[var(--pill-suit-border)] bg-[var(--pill-suit-bg)] px-1.5 py-0.5 font-mono text-[0.625rem] text-[var(--pill-suit-text)]">
                          {item.tag}
                        </span>
                      ) : null}
                    </span>
                  )}

                  {/* Concise Location Description */}
                  <span
                    className={`mt-1 block text-[0.6875rem] leading-relaxed ${
                      isObtained ? 'text-[#5e6675] line-through' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {item.description}
                  </span>
                </span>
              </button>

              {/* Synced Read-Only Note Display */}
              {!isEditing && hasNote && (
                <p className="mt-1.5 pl-6 break-words text-[0.6875rem] italic leading-relaxed text-[var(--text-muted)]">
                  <span className="font-medium">Note:</span> {note}
                </p>
              )}

              {/* Inline Note Editor */}
              {isEditing && (
                <div
                  className="mt-2 flex items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={draftNote}
                    onChange={(e) => setDraftNote(e.target.value)}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        commitDraft(item.id);
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        closeEditor();
                      }
                    }}
                    onBlur={() => {
                      if (draftNote.trim() === '') {
                        closeEditor();
                      }
                    }}
                    placeholder="Add note… Enter to save"
                    aria-label={`Personal note for ${item.name}`}
                    className="h-7 min-w-0 flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-2 text-[0.6875rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-nixie)] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={`Save note for ${item.name}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      e.stopPropagation();
                      commitDraft(item.id);
                    }}
                    className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[var(--pill-suit-border)] bg-[var(--pill-suit-bg)] text-[var(--pill-suit-text)] hover:brightness-110"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </button>
                </div>
              )}

              {/* Compact Action Bar: Notes + Contextual Deep-Link */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-[var(--border-hairline)]/60 pt-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isEditing) {
                        closeEditor();
                        return;
                      }
                      setDraftNote(note);
                      setEditingItemId(item.id);
                      requestAnimationFrame(() => inputRef.current?.focus());
                    }}
                    className={`launcher-control inline-flex min-h-[24px] cursor-pointer items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[0.625rem] ${
                      hasNote || isEditing
                        ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                        : 'border-transparent text-[var(--text-muted)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {hasNote ? (
                      <PencilLine className="h-2.5 w-2.5 shrink-0" strokeWidth={2} />
                    ) : (
                      <MessageSquarePlus className="h-2.5 w-2.5 shrink-0" strokeWidth={2} />
                    )}
                    <span>{hasNote ? 'Edit Note' : '+ Note'}</span>
                  </button>

                  {hasNote && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNoteChange(item.id, '');
                        closeEditor();
                      }}
                      aria-label={`Delete note for ${item.name}`}
                      title="Delete note"
                      className="inline-flex min-h-[24px] cursor-pointer items-center rounded px-1 py-0.5 text-[var(--pill-missable-text)] hover:bg-[var(--pill-missable-bg)]"
                    >
                      <X className="h-3 w-3 shrink-0" strokeWidth={2.25} />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onInspectItem(item.id, item.checklistGroup);
                  }}
                  className="launcher-control inline-flex min-h-[24px] cursor-pointer items-center gap-1 rounded border border-[var(--pill-postcard-border)] bg-[var(--pill-postcard-bg)] px-2 py-0.5 font-mono text-[0.625rem] font-medium text-[var(--pill-postcard-text)] hover:brightness-110"
                >
                  <span>{inspectLabel}</span>
                  <ArrowUpRight className="h-2.5 w-2.5 shrink-0" strokeWidth={2.25} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer hint */}
      <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2 font-mono text-[0.625rem] text-[var(--text-muted)]">
        <span>Synced with Obtainables</span>
        <span className="tabular-nums">
          [{Math.round(pin.x)}, {Math.round(pin.y)}]
        </span>
      </div>
    </div>
  );
}
