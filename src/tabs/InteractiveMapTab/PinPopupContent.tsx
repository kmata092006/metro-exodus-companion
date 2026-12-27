import { AlertTriangle, Check } from 'lucide-react';
import { CategoryPill } from '../../components/CategoryPill';
import type { MapPin, ObtainableItem } from '../../types';

interface PinPopupContentProps {
  pin: MapPin;
  linkedItems: ObtainableItem[];
  obtainedItems: Record<string, boolean>;
  itemNotes: Record<string, string>;
  onToggleItem: (itemId: string) => void;
}

export function PinPopupContent({
  pin,
  linkedItems,
  obtainedItems,
  itemNotes,
  onToggleItem,
}: PinPopupContentProps) {
  const isBundled = linkedItems.length > 1;
  const completedCount = linkedItems.filter((item) => Boolean(obtainedItems[item.id])).length;
  const allComplete = linkedItems.length > 0 && completedCount === linkedItems.length;

  const uniqueCategories = Array.from(new Set(linkedItems.map((i) => i.category)));
  if (uniqueCategories.length === 0) {
    uniqueCategories.push(pin.category);
  }

  return (
    <div className="w-[296px] max-w-[320px] p-3.5 text-[var(--text-primary)]">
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
      <div className="mt-3 max-h-[260px] space-y-2 overflow-y-auto pr-0.5">
        {linkedItems.map((item) => {
          const isObtained = Boolean(obtainedItems[item.id]);
          const note = (itemNotes[item.id] ?? '').trim();
          const isMissable = item.tag === 'Missable' || Boolean(item.missableNote);

          return (
            <div
              key={item.id}
              onClick={(e) => e.stopPropagation()}
              className={`rounded-lg border p-2.5 transition-colors ${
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
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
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

                  {note && (
                    <span className="mt-1 block break-words text-[0.6875rem] italic leading-relaxed text-[var(--text-muted)]">
                      <span className="font-medium">Note:</span> {note}
                    </span>
                  )}
                </span>
              </button>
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
