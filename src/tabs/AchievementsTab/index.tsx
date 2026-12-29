import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { NixieProgressBar } from '../../components/NixieProgressBar';
import { ACHIEVEMENTS } from '../../data';
import { STOREFRONT_CONNECTORS } from '../../services/storefrontSync';
import {
  computeAchievementsBreakdown,
  useProgressStore,
} from '../../store/useProgressStore';
import type { Achievement, AchievementLocationGroup } from '../../types';
import { copyTextToClipboard } from '../ObtainablesTab/copySummary';
import { ScopedResetModal } from '../ObtainablesTab/ScopedResetModal';
import { AchievementRow } from './AchievementRow';

type StatusFilter = 'all' | 'unlocked' | 'locked';
type LocationFilter = 'all' | AchievementLocationGroup;

interface LocationBucketMeta {
  id: AchievementLocationGroup;
  label: string;
}

const LOCATION_BUCKETS: LocationBucketMeta[] = [
  { id: 'general', label: 'General / Any Chapter' },
  { id: 'moscow', label: 'Moscow' },
  { id: 'the-volga', label: 'The Volga' },
  { id: 'yamantau', label: 'Yamantau' },
  { id: 'the-caspian', label: 'The Caspian' },
  { id: 'aurora-summer', label: 'Aurora / Summer' },
  { id: 'the-taiga', label: 'The Taiga' },
  { id: 'the-dead-city', label: 'The Dead City' },
  { id: 'ng-plus', label: 'New Game+ / Iron' },
  { id: 'the-two-colonels', label: 'The Two Colonels' },
  { id: 'sams-story', label: "Sam's Story" },
];

const LOCATION_LABEL_MAP: Record<AchievementLocationGroup, string> = Object.fromEntries(
  LOCATION_BUCKETS.map((b) => [b.id, b.label]),
) as Record<AchievementLocationGroup, string>;

function getLocationGroup(a: Achievement): AchievementLocationGroup {
  return a.locationGroup ?? 'general';
}

function buildAchievementsSummary(
  unlockedMap: Record<string, boolean>,
  progressMap: Record<string, number>,
  notesMap: Record<string, string>,
): string {
  const totalDone = ACHIEVEMENTS.filter((a) => Boolean(unlockedMap[a.id])).length;
  const standard = ACHIEVEMENTS.filter((a) => !a.isHidden);
  const hidden = ACHIEVEMENTS.filter((a) => Boolean(a.isHidden));
  const lines = [`Metro Exodus — Global Achievements (${totalDone}/${ACHIEVEMENTS.length})`];

  const appendSection = (title: string, items: Achievement[]) => {
    const done = items.filter((a) => Boolean(unlockedMap[a.id])).length;
    lines.push(`\n[${title}] (${done}/${items.length})`);
    for (const a of items) {
      const idx = a.index !== undefined ? `#${String(a.index).padStart(2, '0')} ` : '';
      const mark = unlockedMap[a.id] ? '[x]' : '[ ]';
      const counter = a.maxProgress ? ` [${progressMap[a.id] ?? 0}/${a.maxProgress}]` : '';
      const flags = [
        LOCATION_LABEL_MAP[getLocationGroup(a)],
        a.isHidden ? 'Hidden' : '',
        a.isMissable ? 'Missable' : '',
      ]
        .filter(Boolean)
        .join(', ');
      const note = (notesMap[a.id] ?? '').trim();
      lines.push(`${mark} ${idx}${a.name}${counter} (${flags}) — ${a.description}`);
      if (note) lines.push(`    Note: ${note}`);
    }
  };

  appendSection('Standard Achievements', standard);
  appendSection('Hidden Achievements', hidden);
  return lines.join('\n');
}

export function AchievementsTab() {
  const unlockedAchievements = useProgressStore((s) => s.unlockedAchievements);
  const achievementProgress = useProgressStore((s) => s.achievementProgress);
  const achievementNotes = useProgressStore((s) => s.achievementNotes);
  const defaultMaskHidden = useProgressStore((s) => s.appSettings.defaultMaskHidden);
  const preserveFilters = useProgressStore((s) => s.appSettings.preserveFilters);
  const updateAchievementsFilters = useProgressStore((s) => s.updateAchievementsFilters);
  const initialFilters = useRef(useProgressStore.getState().achievementsFilters);
  const pendingAchievementsSearch = useProgressStore((s) => s.pendingAchievementsSearch);
  const consumePendingAchievementsSearch = useProgressStore(
    (s) => s.consumePendingAchievementsSearch,
  );
  const toggleAchievement = useProgressStore((s) => s.toggleAchievement);
  const setAchievementProgress = useProgressStore((s) => s.setAchievementProgress);
  const setAchievementNote = useProgressStore((s) => s.setAchievementNote);
  const resetAllAchievements = useProgressStore((s) => s.resetAllAchievements);
  const pushToast = useProgressStore((s) => s.pushToast);

  const [searchQuery, setSearchQuery] = useState(initialFilters.current.searchQuery);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    initialFilters.current.statusFilter,
  );
  const [locationFilter, setLocationFilter] = useState<LocationFilter>(
    initialFilters.current.locationFilter,
  );
  const [hiddenOnly, setHiddenOnly] = useState(initialFilters.current.hiddenOnly);
  const [missableOnly, setMissableOnly] = useState(initialFilters.current.missableOnly);
  const [maskHiddenDetails, setMaskHiddenDetails] = useState(defaultMaskHidden);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const didMountFiltersRef = useRef(false);
  useEffect(() => {
    if (!didMountFiltersRef.current) {
      didMountFiltersRef.current = true;
      return;
    }
    if (!preserveFilters) return;
    updateAchievementsFilters({
      statusFilter,
      locationFilter,
      hiddenOnly,
      missableOnly,
      searchQuery,
    });
  }, [
    preserveFilters,
    statusFilter,
    locationFilter,
    hiddenOnly,
    missableOnly,
    searchQuery,
    updateAchievementsFilters,
  ]);

  useEffect(() => {
    setMaskHiddenDetails(defaultMaskHidden);
  }, [defaultMaskHidden]);

  useEffect(() => {
    if (pendingAchievementsSearch === null) return;
    setStatusFilter('all');
    setLocationFilter('all');
    setHiddenOnly(false);
    setMissableOnly(false);
    setSearchQuery(pendingAchievementsSearch);
    consumePendingAchievementsSearch();
  }, [pendingAchievementsSearch, consumePendingAchievementsSearch]);

  const breakdown = useMemo(
    () => computeAchievementsBreakdown(unlockedAchievements),
    [unlockedAchievements],
  );

  const bucketCounts = useMemo(() => {
    const counts: Record<AchievementLocationGroup, number> = {
      general: 0,
      moscow: 0,
      'the-volga': 0,
      yamantau: 0,
      'the-caspian': 0,
      'aurora-summer': 0,
      'the-taiga': 0,
      'the-dead-city': 0,
      'ng-plus': 0,
      'the-two-colonels': 0,
      'sams-story': 0,
    };
    for (const a of ACHIEVEMENTS) {
      counts[getLocationGroup(a)] += 1;
    }
    return counts;
  }, []);

  const sections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchesFilters = (a: Achievement) => {
      const isUnlocked = Boolean(unlockedAchievements[a.id]);
      if (statusFilter === 'unlocked' && !isUnlocked) return false;
      if (statusFilter === 'locked' && isUnlocked) return false;
      if (locationFilter !== 'all' && getLocationGroup(a) !== locationFilter) return false;
      if (hiddenOnly && !a.isHidden) return false;
      if (missableOnly && !a.isMissable) return false;
      if (q) {
        const locLabel = LOCATION_LABEL_MAP[getLocationGroup(a)];
        const note = (achievementNotes[a.id] ?? '').toLowerCase();
        const haystack = `${a.index ?? ''} ${a.name} ${a.description} ${locLabel} ${a.segment} ${
          a.isHidden ? 'hidden secret' : 'standard'
        } ${a.isMissable ? 'missable' : ''} ${note}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    };

    const allStandard = ACHIEVEMENTS.filter((a) => !a.isHidden);
    const allHidden = ACHIEVEMENTS.filter((a) => Boolean(a.isHidden));

    return [
      {
        id: 'standard',
        title: 'Standard Achievements',
        totalInSection: allStandard.length,
        doneInSection: allStandard.filter((a) => Boolean(unlockedAchievements[a.id])).length,
        items: allStandard.filter(matchesFilters),
      },
      {
        id: 'hidden',
        title: 'Hidden Achievements',
        totalInSection: allHidden.length,
        doneInSection: allHidden.filter((a) => Boolean(unlockedAchievements[a.id])).length,
        items: allHidden.filter(matchesFilters),
      },
    ].filter((s) => s.items.length > 0);
  }, [
    locationFilter,
    statusFilter,
    hiddenOnly,
    missableOnly,
    searchQuery,
    unlockedAchievements,
    achievementNotes,
  ]);

  const handleCopySummary = async () => {
    const text = buildAchievementsSummary(
      unlockedAchievements,
      achievementProgress,
      achievementNotes,
    );
    const ok = await copyTextToClipboard(text);
    pushToast({
      variant: ok ? 'success' : 'error',
      message: ok
        ? 'Achievements summary copied to clipboard.'
        : 'Clipboard access blocked. Try Export JSON from the Backup modal.',
    });
  };

  const handleConfirmReset = () => {
    resetAllAchievements();
    setResetModalOpen(false);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setLocationFilter('all');
    setHiddenOnly(false);
    setMissableOnly(false);
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'all' ||
    locationFilter !== 'all' ||
    hiddenOnly ||
    missableOnly;

  const connectorLabel = STOREFRONT_CONNECTORS.map((c) =>
    c.provider === 'steam' ? 'Steam' : 'Epic',
  ).join(' & ');

  return (
    <div className="space-y-5">
      {/* Top HUD Panel (Obtainables-aligned typography & layout) */}
      <header className="dossier-panel p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                Account-Wide Tracker · {ACHIEVEMENTS.length} Total
              </p>
              <span
                title="Storefront API sync is planned for a future update; unlocks are saved locally across all profiles."
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-2.5 py-0.5 font-mono text-[0.6875rem] text-[var(--text-secondary)]"
              >
                <Sparkles className="h-3 w-3 text-[var(--pill-postcard-text)]" aria-hidden="true" />
                Manual Tracking · {connectorLabel} Sync Planned
              </span>
            </div>

            <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Achievements Tracker (Global)
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Synced to the exact 68-achievement Steam order (58 Standard + 10 Hidden) with inline progress counters and personal notes. Unlocks persist across all playthrough profiles.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="launcher-control inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-nixie)] hover:text-[var(--accent-nixie)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="launcher-control inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3 font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
            >
              <Copy className="h-3.5 w-3.5 text-[var(--accent-nixie)]" />
              Copy Summary
            </button>

            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="launcher-control inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] px-3 font-mono text-xs font-medium uppercase tracking-wider text-[var(--pill-missable-text)] hover:brightness-110"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Achievements
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
          <NixieProgressBar
            label="Overall Global Achievements Unlocked"
            completed={breakdown.overall.completed}
            total={breakdown.overall.total}
            size="lg"
            showPercent
          />
        </div>

        {/* 4-Card Breakdown Row */}
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="metric-tile metric-tile--amber space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[var(--pill-diary-text)]">
                Base Campaign
              </span>
              <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
                {breakdown.baseCampaign.completed} / {breakdown.baseCampaign.total}
              </span>
            </div>
            <NixieProgressBar
              completed={breakdown.baseCampaign.completed}
              total={breakdown.baseCampaign.total}
              size="sm"
              showCounter={false}
            />
          </div>

          <div className="metric-tile metric-tile--cyan space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[var(--pill-postcard-text)]">
                New Game+ / Iron
              </span>
              <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
                {breakdown.ngPlus.completed} / {breakdown.ngPlus.total}
              </span>
            </div>
            <NixieProgressBar
              completed={breakdown.ngPlus.completed}
              total={breakdown.ngPlus.total}
              size="sm"
              showCounter={false}
            />
          </div>

          <div className="metric-tile metric-tile--purple space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[var(--pill-dlc-text)]">
                The Two Colonels
              </span>
              <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
                {breakdown.twoColonels.completed} / {breakdown.twoColonels.total}
              </span>
            </div>
            <NixieProgressBar
              completed={breakdown.twoColonels.completed}
              total={breakdown.twoColonels.total}
              size="sm"
              showCounter={false}
            />
          </div>

          <div className="metric-tile metric-tile--olive space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[var(--pill-suit-text)]">
                Sam&apos;s Story
              </span>
              <span className="nixie-counter text-sm font-bold text-[var(--text-primary)]">
                {breakdown.samsStory.completed} / {breakdown.samsStory.total}
              </span>
            </div>
            <NixieProgressBar
              completed={breakdown.samsStory.completed}
              total={breakdown.samsStory.total}
              size="sm"
              showCounter={false}
            />
          </div>
        </div>

        {/* Search, Status & Spoiler Mask Row */}
        <div className="mt-5 space-y-4">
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
                placeholder="Search achievement title, description, chapter, notes, hidden, or missable…"
                aria-label="Search achievements"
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

            {/* Solid Active Segmented Status Toggle (Matching Obtainables) */}
            <div
              role="radiogroup"
              aria-label="Achievement unlock status filter"
              className="flex self-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-1 md:self-auto"
            >
              {(['all', 'unlocked', 'locked'] as StatusFilter[]).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setStatusFilter(status)}
                    className={`launcher-control min-h-[32px] cursor-pointer rounded-lg px-3.5 font-mono text-xs font-medium capitalize ${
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

            {/* Mask Hidden Toggle */}
            <button
              type="button"
              aria-pressed={maskHiddenDetails}
              onClick={() => setMaskHiddenDetails((prev) => !prev)}
              className={`launcher-control inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 font-mono text-xs font-medium ${
                maskHiddenDetails
                  ? 'border-[var(--pill-sheet-border)] bg-[var(--pill-sheet-bg)] text-[var(--pill-sheet-text)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              {maskHiddenDetails ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Mask Hidden</span>
            </button>
          </div>

          {/* Location, Chapter & Expansion Filter Buttons (Squared-off Obtainables style) */}
          <div className="space-y-1.5">
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Location, Chapter &amp; Expansion
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={locationFilter === 'all'}
                onClick={() => setLocationFilter('all')}
                className={`launcher-control min-h-[32px] cursor-pointer rounded-lg border px-2.5 font-mono text-xs ${
                  locationFilter === 'all'
                    ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                All ({ACHIEVEMENTS.length})
              </button>

              {LOCATION_BUCKETS.map((bucket) => {
                const active = locationFilter === bucket.id;
                const count = bucketCounts[bucket.id];
                const isDlcBucket =
                  bucket.id === 'the-two-colonels' || bucket.id === 'sams-story';

                return (
                  <button
                    key={bucket.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLocationFilter(bucket.id)}
                    className={`launcher-control min-h-[32px] cursor-pointer rounded-lg border px-2.5 font-mono text-xs ${
                      active
                        ? isDlcBucket
                          ? 'border-[var(--pill-dlc-border)] bg-[var(--pill-dlc-bg)] text-[var(--pill-dlc-text)]'
                          : 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {bucket.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Special Filters (Squared-off Obtainables style) */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)]/70 pt-3">
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Special Filters
            </span>

            <button
              type="button"
              aria-pressed={hiddenOnly}
              onClick={() => setHiddenOnly((prev) => !prev)}
              className={`launcher-control inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 font-mono text-xs ${
                hiddenOnly
                  ? 'border-[var(--pill-sheet-border)] bg-[var(--pill-sheet-bg)] text-[var(--pill-sheet-text)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:border-[var(--pill-sheet-border)] hover:text-[var(--pill-sheet-text)]'
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hidden Only ({breakdown.hidden.total})</span>
            </button>

            <button
              type="button"
              aria-pressed={missableOnly}
              onClick={() => setMissableOnly((prev) => !prev)}
              className={`launcher-control inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 font-mono text-xs ${
                missableOnly
                  ? 'border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] text-[var(--pill-missable-text)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:border-[var(--pill-missable-border)] hover:text-[var(--pill-missable-text)]'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Missable Only ({breakdown.missable.total})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hybrid Grouped Achievement List: Obtainables Section Panels + Preserved Achievement Rows */}
      {sections.length > 0 ? (
        <div className="space-y-5">
          {sections.map((section) => {
            const allDone =
              section.totalInSection > 0 && section.doneInSection >= section.totalInSection;

            return (
              <section key={section.id} className="dossier-panel overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-5 py-3.5">
                  <h2 className="flex items-center gap-2.5 text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                    <span
                      aria-hidden="true"
                      className={`h-4 w-1.5 rounded-full ${
                        allDone ? 'bg-[var(--accent-completed)]' : 'bg-[var(--accent-nixie)]'
                      }`}
                    />
                    {section.title}
                  </h2>
                  <span
                    className={`nixie-counter text-xs font-semibold ${
                      allDone ? 'text-[var(--pill-suit-text)]' : 'text-[var(--accent-nixie)]'
                    }`}
                  >
                    {section.doneInSection} / {section.totalInSection} unlocked
                  </span>
                </div>

                <div className="space-y-2.5 p-4 sm:p-5">
                  {section.items.map((achievement) => (
                    <AchievementRow
                      key={achievement.id}
                      achievement={achievement}
                      locationLabel={LOCATION_LABEL_MAP[getLocationGroup(achievement)]}
                      unlocked={Boolean(unlockedAchievements[achievement.id])}
                      progress={achievementProgress[achievement.id] ?? 0}
                      note={achievementNotes[achievement.id] ?? ''}
                      maskHiddenDetails={maskHiddenDetails}
                      onToggle={toggleAchievement}
                      onProgressChange={setAchievementProgress}
                      onNoteChange={setAchievementNote}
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
            No achievements match your current search or filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="launcher-control inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] px-4 text-xs font-semibold text-[var(--pill-diary-text)] hover:bg-[var(--accent-nixie)] hover:text-[#0E0F12]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      )}

      <ScopedResetModal
        open={resetModalOpen}
        title="Reset Global Achievements?"
        description={`This will clear all ${breakdown.overall.total} unlocked achievements, inline progress counters, and achievement notes across your account. Playthrough obtainables and notes stay untouched, and you can undo right away from the toast.`}
        confirmLabel="Reset Achievements"
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
