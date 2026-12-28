import { useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardCheck, Copy, RotateCcw, Search, X } from 'lucide-react';
import { NixieProgressBar } from '../../components/NixieProgressBar';
import { CHAPTERS, ITEMS } from '../../data';
import {
  computeObtainablesGroupCounts,
  computeObtainablesStats,
  useProgressStore,
} from '../../store/useProgressStore';
import type { ItemCategory } from '../../types';
import { buildScopedSummary, copyTextToClipboard } from './copySummary';
import { ObtainableRow } from './ObtainableRow';
import { ScopedResetModal } from './ScopedResetModal';

type StatusFilter = 'all' | 'obtained' | 'remaining';
type GroupFilter = 'all' | 'collectibles' | 'gear-mods';
type GearTypeFilter = 'all' | 'suit_upgrade' | 'base_weapon' | 'weapon_upgrade';

const COLLECTIBLE_TYPE_OPTIONS: Array<{ label: string; value: 'all' | ItemCategory }> = [
  { label: 'All Types', value: 'all' },
  { label: 'Diary', value: 'diary' },
  { label: 'Postcard', value: 'postcard' },
  { label: 'Sheet Music', value: 'sheet_music' },
  { label: 'Night Hunter Stash', value: 'night_hunter_stash' },
  { label: 'Crew Item', value: 'side_item' },
];

const GEAR_TYPE_OPTIONS: Array<{ label: string; value: GearTypeFilter }> = [
  { label: 'All Types', value: 'all' },
  { label: 'Suit & Utility', value: 'suit_upgrade' },
  { label: 'Base Weapons', value: 'base_weapon' },
  { label: 'Weapon Mods', value: 'weapon_upgrade' },
];

export function OverallObtainablesView() {
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profiles = useProgressStore((s) => s.profiles);
  const toggleItem = useProgressStore((s) => s.toggleItem);
  const setItemNote = useProgressStore((s) => s.setItemNote);
  const resetItemsByIds = useProgressStore((s) => s.resetItemsByIds);
  const pushToast = useProgressStore((s) => s.pushToast);
  const focusMapPin = useProgressStore((s) => s.focusMapPin);
  const pendingObtainablesChapter = useProgressStore((s) => s.pendingObtainablesChapter);
  const consumePendingObtainablesChapter = useProgressStore(
    (s) => s.consumePendingObtainablesChapter,
  );
  const pendingObtainablesSearch = useProgressStore((s) => s.pendingObtainablesSearch);
  const consumePendingObtainablesSearch = useProgressStore(
    (s) => s.consumePendingObtainablesSearch,
  );

  const activeProfile = profiles[activeProfileId];
  const obtainedItems = activeProfile?.obtainedItems ?? {};
  const itemNotes = activeProfile?.itemNotes ?? {};
  const preserveFilters = useProgressStore((s) => s.appSettings.preserveFilters);
  const updateObtainablesFilters = useProgressStore((s) => s.updateObtainablesFilters);
  const initialFilters = useRef(useProgressStore.getState().obtainablesFilters.all);

  // Strictly local state: All | Collectibles | Gear & Mods filters IN PLACE (never switches subtabs).
  const [groupFilter, setGroupFilter] = useState<GroupFilter>(
    initialFilters.current.groupFilter,
  );
  const [collectibleTypeFilter, setCollectibleTypeFilter] = useState<'all' | ItemCategory>(
    initialFilters.current.collectibleTypeFilter,
  );
  const [gearTypeFilter, setGearTypeFilter] = useState<GearTypeFilter>(
    initialFilters.current.gearTypeFilter,
  );
  const [weaponFilter, setWeaponFilter] = useState<string>(initialFilters.current.weaponFilter);
  const [chapterFilter, setChapterFilter] = useState<string>(initialFilters.current.chapterFilter);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    initialFilters.current.statusFilter,
  );
  const [searchQuery, setSearchQuery] = useState(initialFilters.current.searchQuery);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const didMountFiltersRef = useRef(false);
  useEffect(() => {
    if (!didMountFiltersRef.current) {
      didMountFiltersRef.current = true;
      return;
    }
    if (!preserveFilters) return;
    updateObtainablesFilters('all', {
      groupFilter,
      collectibleTypeFilter,
      gearTypeFilter,
      weaponFilter,
      chapterFilter,
      statusFilter,
      searchQuery,
    });
  }, [
    preserveFilters,
    groupFilter,
    collectibleTypeFilter,
    gearTypeFilter,
    weaponFilter,
    chapterFilter,
    statusFilter,
    searchQuery,
    updateObtainablesFilters,
  ]);

  useEffect(() => {
    if (!pendingObtainablesChapter && pendingObtainablesSearch === null) return;
    setGroupFilter('all');
    setCollectibleTypeFilter('all');
    setGearTypeFilter('all');
    setWeaponFilter('all');
    setStatusFilter('all');
    setSearchQuery(pendingObtainablesSearch ?? '');
    setChapterFilter(pendingObtainablesChapter ?? 'all');
    if (pendingObtainablesChapter) consumePendingObtainablesChapter();
    if (pendingObtainablesSearch !== null) consumePendingObtainablesSearch();
  }, [
    pendingObtainablesChapter,
    pendingObtainablesSearch,
    consumePendingObtainablesChapter,
    consumePendingObtainablesSearch,
  ]);

  const handleCopySummary = async () => {
    const text = buildScopedSummary(
      'all',
      'Master Obtainables Tracker',
      activeProfile?.name ?? 'Active Run',
      obtainedItems,
      itemNotes,
    );
    const ok = await copyTextToClipboard(text);
    pushToast({
      variant: ok ? 'success' : 'error',
      message: ok
        ? 'All obtainables summary copied to clipboard.'
        : 'Clipboard access blocked. Try Export JSON from the Backup modal.',
    });
  };

  const handleConfirmReset = () => {
    resetItemsByIds(
      ITEMS.map((i) => i.id),
      'Master Obtainables Tracker',
    );
    setResetModalOpen(false);
  };

  const obtainStats = useMemo(() => computeObtainablesStats(obtainedItems), [obtainedItems]);
  const groupStats = useMemo(() => computeObtainablesGroupCounts(obtainedItems), [obtainedItems]);

  const chaptersWithItems = useMemo(
    () => CHAPTERS.filter((ch) => ITEMS.some((it) => it.chapterId === ch.id)),
    [],
  );

  const weaponOptions = useMemo(() => {
    const set = new Set<string>();
    for (const item of ITEMS) {
      if (item.checklistGroup === 'gear-mods' && item.weapon) {
        set.add(item.weapon);
      }
    }
    return Array.from(set).sort();
  }, []);

  const handleGroupChange = (next: GroupFilter) => {
    setGroupFilter(next);
    setCollectibleTypeFilter('all');
    setGearTypeFilter('all');
    setWeaponFilter('all');
  };

  const resetFilters = () => {
    setGroupFilter('all');
    setCollectibleTypeFilter('all');
    setGearTypeFilter('all');
    setWeaponFilter('all');
    setChapterFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
  };

  const groupedResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chaptersWithItems
      .filter((ch) => chapterFilter === 'all' || chapterFilter === ch.id)
      .map((chapter) => {
        const chapterItems = ITEMS.filter((it) => it.chapterId === chapter.id);
        const chapterDone = chapterItems.filter((it) => Boolean(obtainedItems[it.id])).length;

        const filtered = chapterItems.filter((item) => {
          const isObtained = Boolean(obtainedItems[item.id]);
          if (statusFilter === 'obtained' && !isObtained) return false;
          if (statusFilter === 'remaining' && isObtained) return false;

          if (groupFilter !== 'all' && item.checklistGroup !== groupFilter) return false;
          if (
            groupFilter === 'collectibles' &&
            collectibleTypeFilter !== 'all' &&
            item.category !== collectibleTypeFilter
          ) {
            return false;
          }
          if (groupFilter === 'gear-mods') {
            if (gearTypeFilter !== 'all' && item.category !== gearTypeFilter) return false;
            if (weaponFilter !== 'all' && item.weapon !== weaponFilter) return false;
          }

          if (q) {
            const note = (itemNotes[item.id] ?? '').toLowerCase();
            const haystack = `${item.name} ${item.description} ${chapter.name} ${item.category} ${item.slot ?? ''} ${item.weapon ?? ''} ${item.tag ?? ''} ${note}`.toLowerCase();
            if (!haystack.includes(q)) return false;
          }
          return true;
        });

        return {
          chapter,
          totalInChapter: chapterItems.length,
          doneInChapter: chapterDone,
          items: filtered,
        };
      })
      .filter((group) => group.items.length > 0);
  }, [
    chaptersWithItems,
    chapterFilter,
    groupFilter,
    collectibleTypeFilter,
    gearTypeFilter,
    weaponFilter,
    statusFilter,
    searchQuery,
    obtainedItems,
    itemNotes,
  ]);

  const hasActiveFilters =
    groupFilter !== 'all' ||
    collectibleTypeFilter !== 'all' ||
    gearTypeFilter !== 'all' ||
    weaponFilter !== 'all' ||
    chapterFilter !== 'all' ||
    statusFilter !== 'all' ||
    searchQuery.trim().length > 0;

  return (
    <div className="space-y-5">
      {/* Top HUD Panel */}
      <header className="dossier-panel p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Overall Obtainables · {activeProfile?.name ?? 'Active Run'}
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Master Obtainables Tracker
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              All {obtainStats.overall.total} collectibles, suit upgrades, base weapons, and key mods synced in real time across the app.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="launcher-control inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-nixie)] hover:text-[var(--accent-nixie)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="launcher-control inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3 font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
            >
              <Copy className="h-3.5 w-3.5 text-[var(--accent-nixie)]" />
              Copy Summary
            </button>

            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="launcher-control inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] px-3 font-mono text-xs font-medium uppercase tracking-wider text-[var(--pill-missable-text)] hover:brightness-110"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Obtainables
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
          <NixieProgressBar
            label="Overall Campaign & DLC Progress"
            completed={obtainStats.overall.completed}
            total={obtainStats.overall.total}
            size="lg"
            showPercent
          />
        </div>

        {/* Controls */}
        <div className="mt-5 space-y-4">
          {/* Search & Status Toggle */}
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                strokeWidth={2}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search all 195 obtainables, chapters, or notes…"
                aria-label="Search obtainables"
                className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] pl-10 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-nixie)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="launcher-control absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex self-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-1 md:self-auto">
              {(['all', 'obtained', 'remaining'] as StatusFilter[]).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`launcher-control min-h-[32px] rounded-lg px-3.5 font-mono text-xs font-medium capitalize ${
                      active
                        ? 'bg-[var(--accent-nixie)] text-[#0E0F12]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          {/* In-Place Top-Level Group Filter (Does NOT navigate to subtabs) */}
          <div className="space-y-1.5">
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Filter Group <span className="text-[var(--text-muted)]/70">(in place)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: `All (${obtainStats.overall.total})` },
                  { id: 'collectibles', label: `Collectibles (${groupStats.collectibles.completed}/${groupStats.collectibles.total})` },
                  { id: 'gear-mods', label: `Gear & Mods (${groupStats.gearMods.completed}/${groupStats.gearMods.total})` },
                ] as const
              ).map((opt) => {
                const active = groupFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleGroupChange(opt.id)}
                    aria-pressed={active}
                    className={`launcher-control min-h-[36px] rounded-lg border px-3.5 font-mono text-xs font-medium ${
                      active
                        ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cascading Secondary Filters */}
          {groupFilter === 'collectibles' && (
            <div className="space-y-1.5">
              <p className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                Collectible Type
              </p>
              <div className="flex flex-wrap gap-1.5">
                {COLLECTIBLE_TYPE_OPTIONS.map((opt) => {
                  const active = collectibleTypeFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setCollectibleTypeFilter(opt.value)}
                      className={`launcher-control min-h-[32px] rounded-lg border px-3 font-mono text-xs ${
                        active
                          ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {groupFilter === 'gear-mods' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <p className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                  Gear Category
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {GEAR_TYPE_OPTIONS.map((opt) => {
                    const active = gearTypeFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setGearTypeFilter(opt.value)}
                        className={`launcher-control min-h-[32px] rounded-lg border px-3 font-mono text-xs ${
                          active
                            ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                  Weapon Tag
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setWeaponFilter('all')}
                    className={`launcher-control min-h-[30px] rounded-lg border px-2.5 font-mono text-[0.6875rem] ${
                      weaponFilter === 'all'
                        ? 'border-[var(--pill-weapon-border)] bg-[var(--pill-weapon-bg)] text-[var(--pill-weapon-text)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    All Weapons
                  </button>
                  {weaponOptions.map((w) => {
                    const active = weaponFilter === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setWeaponFilter(w)}
                        className={`launcher-control min-h-[30px] rounded-lg border px-2.5 font-mono text-[0.6875rem] ${
                          active
                            ? 'border-[var(--pill-weapon-border)] bg-[var(--pill-weapon-bg)] text-[var(--pill-weapon-text)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {w}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Chapters & DLCs Pills */}
          <div className="space-y-1.5">
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Chapters &amp; DLCs
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setChapterFilter('all')}
                className={`launcher-control min-h-[32px] rounded-lg border px-2.5 font-mono text-xs ${
                  chapterFilter === 'all'
                    ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                All Chapters
              </button>
              {chaptersWithItems.map((ch) => {
                const active = chapterFilter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setChapterFilter(ch.id)}
                    className={`launcher-control min-h-[32px] rounded-lg border px-2.5 font-mono text-xs ${
                      active
                        ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {ch.segment === 'dlc' ? `DLC: ${ch.name.replace(' (Vladivostok)', '')}` : ch.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Chapter-Grouped Items List */}
      {groupedResults.length > 0 ? (
        <div className="space-y-5">
          {groupedResults.map(({ chapter, totalInChapter, doneInChapter, items }) => (
            <section key={chapter.id} className="dossier-panel overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`h-4 w-1.5 shrink-0 rounded-full ${
                      doneInChapter === totalInChapter
                        ? 'bg-[var(--accent-completed)]'
                        : 'bg-[var(--accent-nixie)]'
                    }`}
                  />
                  <h2 className="truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                    {chapter.name}
                  </h2>
                  {chapter.segment === 'dlc' && (
                    <span className="rounded border border-[var(--pill-dlc-border)] bg-[var(--pill-dlc-bg)] px-1.5 py-0.5 font-mono text-[0.625rem] font-semibold uppercase text-[var(--pill-dlc-text)]">
                      DLC
                    </span>
                  )}
                </div>

                <div className="w-full max-w-[13rem]">
                  <NixieProgressBar
                    completed={doneInChapter}
                    total={totalInChapter}
                    size="sm"
                    showPercent
                  />
                </div>
              </div>

              <div className="divide-y divide-[var(--border-hairline)]/70">
                {items.map((item) => (
                  <ObtainableRow
                    key={item.id}
                    item={item}
                    obtained={Boolean(obtainedItems[item.id])}
                    note={itemNotes[item.id] ?? ''}
                    mapId={chapter.mapId}
                    badgeMode={item.checklistGroup === 'gear-mods' ? 'slot' : 'category'}
                    showWeaponPill={item.checklistGroup === 'gear-mods'}
                    onToggle={toggleItem}
                    onNoteChange={setItemNote}
                    onLocateOnMap={focusMapPin}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="dossier-panel flex flex-col items-center justify-center gap-3 p-10 text-center">
          <p className="font-mono text-sm text-[var(--text-muted)]">
            No obtainables match your current search or filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="launcher-control inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] px-4 text-xs font-semibold text-[var(--pill-diary-text)] hover:bg-[var(--accent-nixie)] hover:text-[#0E0F12]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      )}

      <ScopedResetModal
        open={resetModalOpen}
        title="Reset All Obtainables?"
        description={`This will clear all ${obtainStats.overall.total} obtained checkboxes and personal notes in "${activeProfile?.name ?? 'Active Run'}". Global achievements stay untouched, and you can undo right away from the toast.`}
        confirmLabel="Reset Obtainables"
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
