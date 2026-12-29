import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Copy, RotateCcw, Search, X } from 'lucide-react';
import { NixieProgressBar } from '../../components/NixieProgressBar';
import { CHAPTERS, ITEMS } from '../../data';
import { computeCollectiblesBreakdown, useProgressStore } from '../../store/useProgressStore';
import type { ItemCategory } from '../../types';
import { buildScopedSummary, copyTextToClipboard } from './copySummary';
import { ObtainableRow } from './ObtainableRow';
import { ScopedResetModal } from './ScopedResetModal';

type StatusFilter = 'all' | 'obtained' | 'remaining';

const COLLECTIBLE_TYPE_FILTERS: Array<{ label: string; value: 'all' | ItemCategory }> = [
  { label: 'All Types', value: 'all' },
  { label: 'Diary', value: 'diary' },
  { label: 'Postcard', value: 'postcard' },
  { label: 'Sheet Music', value: 'sheet_music' },
  { label: 'Night Hunter Stash', value: 'night_hunter_stash' },
  { label: 'Crew Item', value: 'side_item' },
];

export function CollectiblesSubtabView() {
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
  const initialFilters = useRef(useProgressStore.getState().obtainablesFilters.collectibles);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    initialFilters.current.statusFilter,
  );
  const [chapterFilter, setChapterFilter] = useState<string>(initialFilters.current.chapterFilter);
  const [typeFilter, setTypeFilter] = useState<'all' | ItemCategory>(
    initialFilters.current.typeFilter,
  );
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
    updateObtainablesFilters('collectibles', {
      statusFilter,
      chapterFilter,
      typeFilter,
      searchQuery,
    });
  }, [
    preserveFilters,
    statusFilter,
    chapterFilter,
    typeFilter,
    searchQuery,
    updateObtainablesFilters,
  ]);

  const collectibleItems = useMemo(
    () => ITEMS.filter((it) => it.checklistGroup === 'collectibles'),
    [],
  );

  useEffect(() => {
    if (!pendingObtainablesFocusItemId) return;
    const target = collectibleItems.find((it) => it.id === pendingObtainablesFocusItemId);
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
    if (typeFilter !== 'all' && typeFilter !== target.category) {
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
    collectibleItems,
    obtainedItems,
    chapterFilter,
    statusFilter,
    typeFilter,
    searchQuery,
    reduceMotion,
    consumePendingObtainablesFocusItemId,
  ]);

  const collectibleChapters = useMemo(
    () => CHAPTERS.filter((ch) => collectibleItems.some((it) => it.chapterId === ch.id)),
    [collectibleItems],
  );

  const breakdown = useMemo(
    () => computeCollectiblesBreakdown(obtainedItems),
    [obtainedItems],
  );

  const groupedResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return collectibleChapters
      .filter((ch) => chapterFilter === 'all' || chapterFilter === ch.id)
      .map((chapter) => {
        const chAll = collectibleItems.filter((it) => it.chapterId === chapter.id);
        const chDone = chAll.filter((it) => Boolean(obtainedItems[it.id])).length;

        const filtered = chAll.filter((item) => {
          const isObtained = Boolean(obtainedItems[item.id]);
          if (statusFilter === 'obtained' && !isObtained) return false;
          if (statusFilter === 'remaining' && isObtained) return false;
          if (typeFilter !== 'all' && item.category !== typeFilter) return false;

          if (q) {
            const note = (itemNotes[item.id] ?? '').toLowerCase();
            const haystack = `${item.name} ${item.description} ${chapter.name} ${item.category} ${item.tag ?? ''} ${note}`.toLowerCase();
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
    collectibleChapters,
    collectibleItems,
    chapterFilter,
    typeFilter,
    statusFilter,
    searchQuery,
    obtainedItems,
    itemNotes,
  ]);

  const handleCopySummary = async () => {
    const text = buildScopedSummary(
      'collectibles',
      'Complete Collectibles Checklist',
      activeProfile?.name ?? 'Active Run',
      obtainedItems,
      itemNotes,
    );
    const ok = await copyTextToClipboard(text);
    pushToast({
      variant: ok ? 'success' : 'error',
      message: ok
        ? 'Collectibles summary copied to clipboard.'
        : 'Clipboard access blocked. Try Export JSON from the Backup modal.',
    });
  };

  const handleConfirmReset = () => {
    resetItemsByIds(
      collectibleItems.map((i) => i.id),
      'Collectibles Checklist',
    );
    setResetModalOpen(false);
  };

  const resetFilters = () => {
    setStatusFilter('all');
    setChapterFilter('all');
    setTypeFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="space-y-5">
      {/* Header / HUD Panel */}
      <header className="dossier-panel p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
              <BookOpen className="h-3.5 w-3.5" />
              Metro Exodus • Main Story &amp; DLCs
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Complete Collectibles Checklist
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              All {breakdown.overall.total} Diaries, Postcards, Sheet Music, Night Hunter Stashes &amp; Crew Items. Progress and notes auto-save per playthrough profile.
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
              Reset Collectibles
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
          <NixieProgressBar
            label="Overall Collectibles Obtained"
            completed={breakdown.overall.completed}
            total={breakdown.overall.total}
            size="lg"
            showPercent
          />
        </div>

        {/* 4-Card Breakdown Row */}
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3.5 py-2.5">
            <span className="font-mono text-xs text-[var(--pill-diary-text)]">Diaries</span>
            <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
              {breakdown.diaries.completed} / {breakdown.diaries.total}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3.5 py-2.5">
            <span className="font-mono text-xs text-[var(--pill-postcard-text)]">Postcards</span>
            <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
              {breakdown.postcards.completed} / {breakdown.postcards.total}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3.5 py-2.5">
            <span className="font-mono text-xs text-[var(--pill-sheet-text)]">Sheet Music</span>
            <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
              {breakdown.sheetMusic.completed} / {breakdown.sheetMusic.total}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3.5 py-2.5">
            <span className="font-mono text-xs text-[var(--pill-suit-text)]">Stashes &amp; Crew</span>
            <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
              {breakdown.stashesCrew.completed} / {breakdown.stashesCrew.total}
            </span>
          </div>
        </div>

        {/* Search, Status, Chapters & Types */}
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
                placeholder="Search 132 collectibles (diaries, postcards, music, stashes)…"
                aria-label="Search collectibles"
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
              {collectibleChapters.map((ch) => {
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

          <div className="space-y-1.5">
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Collectible Type
            </p>
            <div className="flex flex-wrap gap-1.5">
              {COLLECTIBLE_TYPE_FILTERS.map((opt) => {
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
                    {chapter.segment === 'dlc' ? `DLC: ${chapter.name}` : chapter.name}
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
                      badgeMode="category"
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
            No collectibles match your current search or filters.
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
        title="Reset Collectibles Checklist?"
        description={`This will uncheck all ${breakdown.overall.total} collectibles and clear their personal notes for "${activeProfile?.name ?? 'Active Run'}". Gear & Mods, other profiles, and global achievements stay untouched. You can undo right after from the toast notification.`}
        confirmLabel="Reset Collectibles"
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
