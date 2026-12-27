import { ChevronRight, Eye, EyeOff, Layers } from 'lucide-react';
import { NixieProgressBar } from '../../components/NixieProgressBar';
import { computeMapRegionStats } from '../../store/progressStats';
import type { ItemCategory, ObtainedPinsMode, PoiCategory, RegionMapData } from '../../types';
import { ITEM_CATEGORY_META, POI_CATEGORY_META } from './mapIcons';

interface MapControlsDrawerProps {
  activeMap: RegionMapData;
  chapterTotalItems: number;
  obtainedItems: Record<string, boolean>;
  obtainedPinsMode: ObtainedPinsMode;
  visibleItemCategories: ItemCategory[];
  showPois: boolean;
  visiblePoiCategories: PoiCategory[];
  onCollapse: () => void;
  onChangeObtainedMode: (mode: ObtainedPinsMode) => void;
  onToggleItemCategory: (category: ItemCategory) => void;
  onSetAllItemCategories: (categories: ItemCategory[]) => void;
  onToggleShowPois: () => void;
  onTogglePoiCategory: (category: PoiCategory) => void;
  onSetAllPoiCategories: (categories: PoiCategory[]) => void;
}

const OBTAINED_MODES: Array<{ id: ObtainedPinsMode; label: string }> = [
  { id: 'show', label: 'Show' },
  { id: 'dim', label: 'Dim' },
  { id: 'hide', label: 'Hide' },
];

export function MapControlsDrawer({
  activeMap,
  chapterTotalItems,
  obtainedItems,
  obtainedPinsMode,
  visibleItemCategories,
  showPois,
  visiblePoiCategories,
  onCollapse,
  onChangeObtainedMode,
  onToggleItemCategory,
  onSetAllItemCategories,
  onToggleShowPois,
  onTogglePoiCategory,
  onSetAllPoiCategories,
}: MapControlsDrawerProps) {
  const mapStat = computeMapRegionStats(activeMap, obtainedItems);
  const unmappedCount = Math.max(0, chapterTotalItems - mapStat.total);

  // Group obtainable categories actually present on this map
  const presentItemCategories = Array.from(
    new Set(activeMap.pins.map((p) => p.category)),
  );
  const itemCountsByCat = new Map<ItemCategory, { completed: number; total: number }>();
  for (const cat of presentItemCategories) {
    const ids = new Set<string>();
    for (const pin of activeMap.pins) {
      if (pin.category !== cat) continue;
      for (const id of pin.itemIds) ids.add(id);
    }
    let completed = 0;
    for (const id of ids) {
      if (obtainedItems[id]) completed++;
    }
    itemCountsByCat.set(cat, { completed, total: ids.size });
  }

  // Group reference POI categories actually present on this map
  const presentPoiCategories = Array.from(
    new Set(activeMap.pois.map((p) => p.category)),
  );
  const poiCountsByCat = new Map<PoiCategory, number>();
  for (const poi of activeMap.pois) {
    poiCountsByCat.set(poi.category, (poiCountsByCat.get(poi.category) ?? 0) + 1);
  }

  const visibleItemSet = new Set(visibleItemCategories);
  const visiblePoiSet = new Set(visiblePoiCategories);

  return (
    <aside
      aria-label="Map layers and POI controls"
      className="dossier-panel flex h-full w-72 shrink-0 flex-col overflow-hidden sm:w-80"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[var(--accent-nixie)]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Map Layers</h2>
        </div>
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Collapse layers drawer"
          title="Collapse drawer"
          className="launcher-control flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        {/* Active Region Progress */}
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3.5">
          <NixieProgressBar
            label={`${activeMap.name} (Mapped)`}
            completed={mapStat.completed}
            total={mapStat.total}
            size="md"
            showPercent
          />
          {unmappedCount > 0 && (
            <p className="mt-2 font-mono text-[0.6875rem] text-[var(--text-muted)]">
              +{unmappedCount} unmapped chapter {unmappedCount === 1 ? 'item' : 'items'} in Obtainables
            </p>
          )}
        </section>

        {/* Obtained Pins Mode */}
        <section className="space-y-2">
          <p className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
            Obtained Pins Mode
          </p>
          <div
            role="radiogroup"
            aria-label="Obtained pins visibility mode"
            className="grid grid-cols-3 gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-1"
          >
            {OBTAINED_MODES.map((mode) => {
              const active = obtainedPinsMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChangeObtainedMode(mode.id)}
                  className={`launcher-control min-h-[30px] cursor-pointer rounded-md border text-xs font-medium ${
                    active
                      ? 'border-[var(--pill-diary-border)] bg-[var(--bg-card-hover)] text-[var(--pill-diary-text)] shadow-sm'
                      : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Obtainable Pin Layers */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Obtainable Pins
            </p>
            <div className="flex items-center gap-1.5 font-mono text-[0.6875rem]">
              <button
                type="button"
                onClick={() => onSetAllItemCategories(presentItemCategories)}
                className="cursor-pointer rounded px-1 py-0.5 text-[var(--pill-diary-text)] transition-colors hover:bg-[var(--pill-diary-bg)]"
              >
                All
              </button>
              <span className="text-[var(--text-muted)]">·</span>
              <button
                type="button"
                onClick={() => onSetAllItemCategories([])}
                className="cursor-pointer rounded px-1 py-0.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
              >
                None
              </button>
            </div>
          </div>

          <ul className="space-y-1.5">
            {presentItemCategories.map((cat) => {
              const meta = ITEM_CATEGORY_META[cat];
              const count = itemCountsByCat.get(cat) ?? { completed: 0, total: 0 };
              const checked = visibleItemSet.has(cat);
              const isComplete = count.total > 0 && count.completed >= count.total;

              return (
                <li key={cat}>
                  <button
                    type="button"
                    aria-pressed={checked}
                    onClick={() => onToggleItemCategory(cat)}
                    className={`launcher-control flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs ${
                      checked
                        ? 'border-[var(--border-hover)] bg-[var(--bg-sidebar)] text-[var(--text-primary)] hover:border-[var(--accent-nixie)]/60 hover:bg-[var(--bg-card-hover)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-chrome)]/40 text-[var(--text-muted)] opacity-70 hover:border-[var(--border-hover)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] hover:opacity-100'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-[var(--bg-chrome)]"
                        style={{ borderColor: checked ? meta.color : '#3e4656' }}
                      >
                        <img
                          src={meta.iconPath}
                          alt=""
                          className="h-3.5 w-3.5 object-contain"
                          draggable={false}
                        />
                      </span>
                      <span className="truncate font-medium">{meta.label}</span>
                    </span>

                    <span className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`nixie-counter text-[0.6875rem] ${
                          isComplete ? 'text-[var(--pill-suit-text)]' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {count.completed}/{count.total}
                      </span>
                      {checked ? (
                        <Eye className="h-3.5 w-3.5 text-[var(--accent-nixie)]" aria-hidden="true" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Reference Layers (Map-Only POIs — Not Counted in Completion) */}
        <section className="space-y-2.5 border-t border-[var(--border-hairline)] pt-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                Reference Layers
              </p>
              <p className="text-[0.6875rem] text-[var(--text-muted)]">
                Not counted in completion
              </p>
            </div>

            <button
              type="button"
              aria-pressed={showPois}
              onClick={onToggleShowPois}
              className={`launcher-control inline-flex min-h-[28px] shrink-0 cursor-pointer items-center gap-1 rounded-md border px-2 font-mono text-[0.6875rem] font-medium ${
                showPois
                  ? 'border-[var(--pill-postcard-border)] bg-[var(--pill-postcard-bg)] text-[var(--pill-postcard-text)] hover:brightness-125'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              {showPois ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
              <span>{showPois ? 'Shown' : 'Hidden'}</span>
            </button>
          </div>

          {presentPoiCategories.length === 0 ? (
            <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3 py-2.5 text-xs text-[var(--text-muted)]">
              No reference POIs on this map.
            </p>
          ) : (
            <>
              <div className="flex items-center justify-end gap-1.5 font-mono text-[0.6875rem]">
                <button
                  type="button"
                  onClick={() => onSetAllPoiCategories(presentPoiCategories)}
                  className="cursor-pointer rounded px-1 py-0.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
                >
                  All POIs
                </button>
                <span className="text-[var(--text-muted)]">·</span>
                <button
                  type="button"
                  onClick={() => onSetAllPoiCategories([])}
                  className="cursor-pointer rounded px-1 py-0.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
                >
                  None
                </button>
              </div>

              <ul className={`space-y-1.5 ${showPois ? '' : 'opacity-50'}`}>
                {presentPoiCategories.map((cat) => {
                  const meta = POI_CATEGORY_META[cat];
                  const count = poiCountsByCat.get(cat) ?? 0;
                  const checked = visiblePoiSet.has(cat);

                  return (
                    <li key={cat}>
                      <button
                        type="button"
                        aria-pressed={checked}
                        disabled={!showPois}
                        onClick={() => onTogglePoiCategory(cat)}
                        className={`launcher-control flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs enabled:cursor-pointer disabled:cursor-not-allowed ${
                          checked && showPois
                            ? 'border-[var(--border-hover)] bg-[var(--bg-sidebar)] text-[var(--text-primary)] enabled:hover:border-[var(--accent-nixie)]/60 enabled:hover:bg-[var(--bg-card-hover)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-chrome)]/40 text-[var(--text-muted)] enabled:hover:border-[var(--border-hover)] enabled:hover:bg-[var(--bg-card)] enabled:hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#4d5669] bg-[var(--bg-chrome)]">
                            <img
                              src={meta.iconPath}
                              alt=""
                              className="h-3.5 w-3.5 object-contain"
                              draggable={false}
                            />
                          </span>
                          <span className="truncate font-medium">{meta.label}</span>
                        </span>

                        <span className="nixie-counter shrink-0 text-[0.6875rem] text-[var(--text-secondary)]">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
      </div>
    </aside>
  );
}
