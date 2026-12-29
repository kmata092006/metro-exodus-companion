import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, RotateCcw, Search, Wrench, X } from 'lucide-react';
import { NixieProgressBar } from '../../components/NixieProgressBar';
import { CHAPTERS, ITEMS } from '../../data';
import { computeGearModsBreakdown, useProgressStore } from '../../store/useProgressStore';
import { buildScopedSummary, copyTextToClipboard } from './copySummary';
import { ObtainableRow } from './ObtainableRow';
import { ScopedResetModal } from './ScopedResetModal';

type StatusFilter = 'all' | 'obtained' | 'remaining';
type GearTypeFilter = 'all' | 'suit_all' | 'weapon' | 'mod';

const TYPE_FILTERS: Array<{ label: string; value: GearTypeFilter }> = [
  { label: 'All Types', value: 'all' },
  { label: 'Suit & Utility', value: 'suit_all' },
  { label: 'Base Weapons', value: 'weapon' },
  { label: 'Weapon Mods', value: 'mod' },
];

export function GearModsSubtabView() {
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profiles = useProgressStore((s) => s.profiles);
  const toggleItem = useProgressStore((s) => s.toggleItem);
  const setItemNote = useProgressStore((s) => s.setItemNote);
  const resetItemsByIds = useProgressStore((s) => s.resetItemsByIds);
  const focusMapPin = useProgressStore((s) => s.focusMapPin);
  const pushToast = useProgressStore((s) => s.pushToast);

  const activeProfile = profiles[activeProfileId];
  const obtainedItems = activeProfile?.obtainedItems ?? {};
  const itemNotes = activeProfile?.itemNotes ?? {};
  const preserveFilters = useProgressStore((s) => s.appSettings.preserveFilters);
  const reduceMotion = useProgressStore((s) => s.appSettings.reduceMotion);
  const updateObtainablesFilters = useProgressStore((s) => s.updateObtainablesFilters);
  const pendingObtainablesFocusItemId = useProgressStore(
    (s) => s.pendingObtainablesFocusItemId,
  );
  const consumePendingObtainablesFocusItemId = useProgressStore(
    (s) => s.consumePendingObtainablesFocusItemId,
  );
  const initialFilters = useRef(useProgressStore.getState().obtainablesFilters.gearMods);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    initialFilters.current.statusFilter,
  );
  const [typeFilter, setTypeFilter] = useState<GearTypeFilter>(initialFilters.current.typeFilter);
  const [chapterFilter, setChapterFilter] = useState<string>(initialFilters.current.chapterFilter);
  const [searchQuery, setSearchQuery] = useState(initialFilters.current.searchQuery);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const didMountFiltersRef = useRef(false);
  useEffect(() => {
    if (!didMountFiltersRef.current) {
      didMountFiltersRef.current = true;
      return;
    }
    if (!preserveFilters) return;
    updateObtainablesFilters('gearMods', {
      statusFilter,
      typeFilter,
      chapterFilter,
      searchQuery,
    });
  }, [
    preserveFilters,
    statusFilter,
    typeFilter,
    chapterFilter,
    searchQuery,
    updateObtainablesFilters,
  ]);

  const gearItems = useMemo(
    () => ITEMS.filter((it) => it.checklistGroup === 'gear-mods'),
    [],
  );

  useEffect(() => {
    if (!pendingObtainablesFocusItemId) return;
    const target = gearItems.find((it) => it.id === pendingObtainablesFocusItemId);
    if (!target) return;

    const isTargetObtained = Boolean(obtainedItems[target.id]);
    if (chapterFilter !== 'all' && chapterFilter !== target.chapterId) {
      setChapterFilter('all');
    }
    if (
      (statusFilter === 'obtained' && !isTargetObtained) ||
      (statusFilter === 'remaining' && isTargetObtained)
    ) {
      setStatusFilter('all');
    }
    const typeMismatch =
      (typeFilter === 'suit_all' && target.category !== 'suit_upgrade') ||
      (typeFilter === 'weapon' && target.category !== 'base_weapon') ||
      (typeFilter === 'mod' && target.category !== 'weapon_upgrade');
    if (typeMismatch) {
      setTypeFilter('all');
    }
    if (searchQuery.trim().length > 0) {
      setSearchQuery('');
    }

    setHighlightedItemId(target.id);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedItemId(null);
      highlightTimerRef.current = null;
    }, 2600);

    consumePendingObtainablesFocusItemId();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById(`obtainable-row-${target.id}`);
        el?.scrollIntoView({
          behavior: reduceMotion === 'none' ? 'auto' : 'smooth',
          block: 'center',
        });
      });
    });
  }, [
    pendingObtainablesFocusItemId,
    gearItems,
    obtainedItems,
    chapterFilter,
    statusFilter,
    typeFilter,
    searchQuery,
    reduceMotion,
    consumePendingObtainablesFocusItemId,
  ]);

  const gearChapters = useMemo(
    () => CHAPTERS.filter((ch) => gearItems.some((it) => it.chapterId === ch.id)),
    [gearItems],
  );

  const breakdown = useMemo(() => computeGearModsBreakdown(obtainedItems), [obtainedItems]);

  const groupedResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return gearChapters
      .filter((ch) => chapterFilter === 'all' || chapterFilter === ch.id)
      .map((chapter) => {
        const chAll = gearItems.filter((it) => it.chapterId === chapter.id);
        const chDone = chAll.filter((it) => Boolean(obtainedItems[it.id])).length;

        const filtered = chAll.filter((item) => {
          const isObtained = Boolean(obtainedItems[item.id]);
          if (statusFilter === 'obtained' && !isObtained) return false;
          if (statusFilter === 'remaining' && isObtained) return false;

          if (typeFilter === 'suit_all' && item.category !== 'suit_upgrade') return false;
          if (typeFilter === 'weapon' && item.category !== 'base_weapon') return false;
          if (typeFilter === 'mod' && item.category !== 'weapon_upgrade') return false;

          if (q) {
            const note = (itemNotes[item.id] ?? '').toLowerCase();
            const haystack = `${item.name} ${item.slot ?? ''} ${item.weapon ?? ''} ${item.description} ${chapter.name} ${item.tag ?? ''} ${note}`.toLowerCase();
            if (!haystack.includes(q)) return false;
          }
          return true;
        });

        return {
          chapter,
          totalInChapter: chAll.length,
          doneInChapter: chDone,
          items: filtered,
        };
      })
      .filter((g) => g.items.length > 0);
  }, [
    gearChapters,
    gearItems,
    chapterFilter,
    typeFilter,
    statusFilter,
    searchQuery,
    obtainedItems,
    itemNotes,
  ]);

  const handleCopySummary = async () => {
    const text = buildScopedSummary(
      'gear-mods',
      'Suit, Utility & Weapon Mods Checklist',
      activeProfile?.name ?? 'Active Run',
      obtainedItems,
      itemNotes,
    );
    const ok = await copyTextToClipboard(text);
    pushToast({
      variant: ok ? 'success' : 'error',
      message: ok
        ? 'Gear & mods summary copied to clipboard.'
        : 'Clipboard access blocked. Try Export JSON from the Backup modal.',
    });
  };

  const handleConfirmReset = () => {
    resetItemsByIds(
      gearItems.map((i) => i.id),
      'Gear & Mods Checklist',
    );
    setResetModalOpen(false);
  };

  const resetFilters = () => {
    setStatusFilter('all');
    setTypeFilter('all');
    setChapterFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="space-y-5">
      {/* Header / HUD Panel */}
      <header className="dossier-panel p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
              <Wrench className="h-3.5 w-3.5" />
              Metro Exodus • Main Story &amp; DLCs
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Suit, Utility &amp; Weapon Mods Checklist
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              All {breakdown.overall.total} suit upgrades, base weapons, and key/rare weapon mods. Progress and notes auto-save per playthrough profile.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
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
              Reset Gear &amp; Mods
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
          <NixieProgressBar
            label="Overall Gear & Mods Obtained"
            completed={breakdown.overall.completed}
            total={breakdown.overall.total}
            size="lg"
            showPercent
          />
        </div>

        {/* 4-Card Breakdown Row */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[var(--pill-suit-text)]">Main Suit &amp; Utility</span>
              <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
                {breakdown.mainSuit.completed} / {breakdown.mainSuit.total}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[0.625rem] text-[var(--text-muted)]">
              Unlocks Dressed for Success
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3.5 py-2.5">
            <span className="font-mono text-xs text-[var(--pill-base-weapon-text)]">Base Weapons</span>
            <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
              {breakdown.baseWeapons.completed} / {breakdown.baseWeapons.total}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3.5 py-2.5">
            <span className="font-mono text-xs text-[var(--pill-diary-text)]">Key &amp; Rare Mods</span>
            <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
              {breakdown.weaponMods.completed} / {breakdown.weaponMods.total}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3.5 py-2.5">
            <span className="font-mono text-xs text-[var(--pill-sheet-text)]">Sam&apos;s Story Suit</span>
            <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
              {breakdown.dlcSuit.completed} / {breakdown.dlcSuit.total}
            </span>
          </div>
        </div>

        {/* Search, Status, Types & Chapters */}
        <div className="mt-5 space-y-3.5">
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
                placeholder="Search 63 gear & weapon mods…"
                aria-label="Search gear and mods"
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

          <div className="space-y-1.5">
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Gear Category
            </p>
            <div className="flex flex-wrap gap-1.5">
              {TYPE_FILTERS.map((opt) => {
                const active = typeFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTypeFilter(opt.value)}
                    className={`launcher-control min-h-[32px] rounded-lg border px-2.5 font-mono text-xs ${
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
              {gearChapters.map((ch) => {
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
                    {ch.segment === 'dlc' ? ch.name.replace(' (Vladivostok)', '') : ch.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Checklist Sections */}
      {groupedResults.length > 0 ? (
        <div className="space-y-5">
          {groupedResults.map(({ chapter, totalInChapter, doneInChapter, items }) => {
            const allDone = doneInChapter === totalInChapter;
            return (
              <section key={chapter.id} className="dossier-panel overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-5 py-3.5">
                  <h2 className="flex items-center gap-2.5 text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                    <span
                      aria-hidden="true"
                      className={`h-4 w-1.5 rounded-full ${
                        allDone ? 'bg-[var(--accent-completed)]' : 'bg-[var(--accent-nixie)]'
                      }`}
                    />
                    {chapter.name.replace(' (Vladivostok)', '')}
                  </h2>
                  <span
                    className={`nixie-counter text-xs font-semibold ${
                      allDone ? 'text-[var(--pill-suit-text)]' : 'text-[var(--accent-nixie)]'
                    }`}
                  >
                    {doneInChapter} / {totalInChapter} obtained
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-hairline)]/70">
                  {items.map((item) => (
                    <ObtainableRow
                      key={item.id}
                      item={item}
                      obtained={Boolean(obtainedItems[item.id])}
                      note={itemNotes[item.id] ?? ''}
                      mapId={chapter.mapId}
                      showIndex
                      badgeMode="slot"
                      highlighted={highlightedItemId === item.id}
                      onToggle={toggleItem}
                      onNoteChange={setItemNote}
                      onLocateOnMap={focusMapPin}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="dossier-panel flex flex-col items-center justify-center gap-3 p-10 text-center">
          <p className="font-mono text-sm text-[var(--text-muted)]">
            No gear or mods match your current search or filters.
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

      {/* Workbench / Achievement Tip Footer */}
      <footer className="px-2 pb-2 text-center">
        <p className="font-mono text-xs leading-relaxed text-[var(--text-muted)]">
          Tip: Standard weapon attachments can also be stripped off fallen or knocked-out enemies (hold reload/interact) to permanently unlock them at workbenches. Collecting all 13 main-campaign suit upgrades (8 in Volga + 5 in Caspian) unlocks the{' '}
          <span className="text-[var(--accent-nixie)]">Dressed for Success</span> achievement.
        </p>
      </footer>

      <ScopedResetModal
        open={resetModalOpen}
        title="Reset Gear & Mods Checklist?"
        description={`This will uncheck all ${breakdown.overall.total} gear and mod entries and clear their personal notes for "${activeProfile?.name ?? 'Active Run'}". Collectibles, other profiles, and global achievements stay untouched. You can undo right after from the toast notification.`}
        confirmLabel="Reset Gear & Mods"
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
