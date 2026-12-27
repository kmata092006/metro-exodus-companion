import { useMemo, useRef } from 'react';
import {
  DatabaseBackup,
  Home as HomeIcon,
  Settings,
  UserRound,
} from 'lucide-react';
import { CategoryPill, type PillVariant } from '../../components/CategoryPill';
import { NixieClock } from '../../components/NixieClock';
import { NixieProgressBar } from '../../components/NixieProgressBar';
import { ProfileLockGlyph } from '../../components/ProfileLockIcon';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import {
  computeAchievementsStats,
  computeCategoryBreakdown,
  computeChapterAnalytics,
  computeMissablesStats,
  computeObtainablesGroupCounts,
  computeObtainablesStats,
  useProgressStore,
} from '../../store/useProgressStore';
import { CategoryBreakdownCard } from './CategoryBreakdownCard';
import { ChapterProgressChart } from './ChapterProgressChart';
import { ReadinessInsightsCard } from './ReadinessInsightsCard';

const LEGEND_PILLS: PillVariant[] = [
  'diary',
  'postcard',
  'sheet_music',
  'night_hunter_stash',
  'side_item',
  'suit_upgrade',
  'base_weapon',
  'weapon_upgrade',
  'dlc',
  'missable',
];

interface HomeTabProps {
  onOpenProfiles: () => void;
  onOpenBackup: () => void;
  onOpenSettings: () => void;
}

export function HomeTab({ onOpenProfiles, onOpenBackup, onOpenSettings }: HomeTabProps) {
  const headerRef = useRef<HTMLElement>(null);
  const clockWrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profiles = useProgressStore((s) => s.profiles);
  const unlockedAchievements = useProgressStore((s) => s.unlockedAchievements);
  const openObtainables = useProgressStore((s) => s.openObtainables);
  const openObtainablesForChapter = useProgressStore((s) => s.openObtainablesForChapter);
  const jumpToRegionMap = useProgressStore((s) => s.jumpToRegionMap);
  const setActiveTab = useProgressStore((s) => s.setActiveTab);

  const activeProfile = profiles[activeProfileId];
  const obtainedItems = activeProfile?.obtainedItems ?? {};
  const itemNotes = activeProfile?.itemNotes ?? {};

  const obtainStats = useMemo(() => computeObtainablesStats(obtainedItems), [obtainedItems]);
  const groupStats = useMemo(
    () => computeObtainablesGroupCounts(obtainedItems),
    [obtainedItems],
  );
  const achStats = useMemo(
    () => computeAchievementsStats(unlockedAchievements),
    [unlockedAchievements],
  );
  const categoryBreakdown = useMemo(
    () => computeCategoryBreakdown(obtainedItems),
    [obtainedItems],
  );
  const chapterAnalytics = useMemo(
    () => computeChapterAnalytics(obtainedItems),
    [obtainedItems],
  );
  const missables = useMemo(() => computeMissablesStats(obtainedItems), [obtainedItems]);

  const notesCount = useMemo(
    () => Object.values(itemNotes).filter((v) => v.trim().length > 0).length,
    [itemNotes],
  );

  const handleHeaderMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const header = headerRef.current;
    if (!header) return;
    const rect = header.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    header.style.setProperty('--spotlight-x', `${x}px`);
    header.style.setProperty('--spotlight-y', `${y}px`);
    header.style.setProperty('--spotlight-opacity', '1');

    const clockEl = clockWrapRef.current;
    if (clockEl) {
      const cRect = clockEl.getBoundingClientRect();
      const dx = Math.max(cRect.left - e.clientX, 0, e.clientX - cRect.right);
      const dy = Math.max(cRect.top - e.clientY, 0, e.clientY - cRect.bottom);
      const distance = Math.hypot(dx, dy);
      const maxRange = 340;
      const boost = Math.max(0, Math.min(1, 1 - distance / maxRange));
      clockEl.style.setProperty('--led-boost', boost.toFixed(3));
    }
  };

  const handleHeaderMouseLeave = () => {
    headerRef.current?.style.setProperty('--spotlight-opacity', '0');
    clockWrapRef.current?.style.setProperty('--led-boost', '0');
  };

  const lockState = activeProfile?.lockState ?? 'unlocked';

  return (
    <div className="space-y-5">
      {/* Main Header Panel with Cursor Spotlight, Reactive Nixie Stealth Watch & Color Legend */}
      <header
        ref={headerRef}
        onMouseMove={handleHeaderMouseMove}
        onMouseLeave={handleHeaderMouseLeave}
        className="dossier-panel relative overflow-hidden p-5 sm:p-6"
      >
        <div className="home-header-spotlight" aria-hidden="true" />

        <div className="relative z-[2] flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="space-y-1.5">
              <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
                <HomeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Aurora Field Dossier // Command Overview
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  {activeProfile?.name ?? 'Active Playthrough'}
                </h1>
                {lockState === 'protected' && (
                  <span
                    title="Profile protected: reset & deletion blocked, editing allowed"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-[#E59A3C]"
                  >
                    <ProfileLockGlyph lockState="protected" className="h-3 w-3" />
                    Protected
                  </span>
                )}
                {lockState === 'locked' && (
                  <span
                    title="Profile fully locked: read-only until unlocked"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-[#E05252]"
                  >
                    <ProfileLockGlyph lockState="locked" className="h-3 w-3" />
                    Read-Only
                  </span>
                )}
                {activeProfile?.difficulty && (
                  <span className="rounded-full border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-2.5 py-0.5 font-mono text-[0.6875rem] font-medium text-[var(--text-secondary)]">
                    {activeProfile.difficulty}
                  </span>
                )}
                {activeProfile?.isNewGamePlus && (
                  <span className="rounded-full border border-[var(--pill-dlc-border)] bg-[var(--pill-dlc-bg)] px-2.5 py-0.5 font-mono text-[0.6875rem] font-semibold text-[var(--pill-dlc-text)]">
                    NG+
                  </span>
                )}
              </div>

              <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
                <span className="nixie-counter font-semibold text-[var(--text-primary)]">
                  {obtainStats.overall.completed} / {obtainStats.overall.total}
                </span>{' '}
                campaign &amp; DLC obtainables secured ({obtainStats.overall.percent}%), plus{' '}
                <span className="nixie-counter font-semibold text-[var(--text-primary)]">
                  {achStats.overall.completed} / {achStats.overall.total}
                </span>{' '}
                global achievements unlocked across all profiles.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenProfiles}
                className="launcher-control inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
              >
                <UserRound className="h-3.5 w-3.5 text-[var(--accent-nixie)]" />
                Manage Profiles
              </button>
              <button
                type="button"
                onClick={onOpenBackup}
                className="launcher-control inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
              >
                <DatabaseBackup className="h-3.5 w-3.5 text-[var(--pill-weapon-text)]" />
                Backup / Import
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="launcher-control inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
              >
                <Settings className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                Settings
              </button>
            </div>
          </div>

          <div ref={clockWrapRef} className="flex shrink-0 lg:justify-end">
            <NixieClock />
          </div>
        </div>

        {/* Retained Category & Status Pills Serving as Chart Legend */}
        <div className="relative z-[2] mt-5 space-y-2 border-t border-[var(--border-hairline)] pt-4">
          <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
            Chart &amp; Analytics Color Legend
          </p>
          <div className="flex flex-wrap gap-2">
            {LEGEND_PILLS.map((variant) => (
              <CategoryPill key={variant} variant={variant} />
            ))}
          </div>
        </div>
      </header>

      {/* Top KPI & Completion Row (Static Panels) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="dossier-panel p-4">
          <NixieProgressBar
            label="Overall Obtainables"
            completed={obtainStats.overall.completed}
            total={obtainStats.overall.total}
            size="md"
            showPercent
          />
          <p className="mt-2 font-mono text-[0.6875rem] text-[var(--text-muted)]">
            Active playthrough profile
          </p>
        </div>

        <div className="dossier-panel p-4">
          <NixieProgressBar
            label="Collectibles"
            completed={groupStats.collectibles.completed}
            total={groupStats.collectibles.total}
            size="md"
            showPercent
          />
          <p className="mt-2 font-mono text-[0.6875rem] text-[var(--text-muted)]">
            Diaries, postcards, music &amp; stashes
          </p>
        </div>

        <div className="dossier-panel p-4">
          <NixieProgressBar
            label="Gear & Mods"
            completed={groupStats.gearMods.completed}
            total={groupStats.gearMods.total}
            size="md"
            showPercent
          />
          <p className="mt-2 font-mono text-[0.6875rem] text-[var(--text-muted)]">
            Suit upgrades, weapons &amp; mods
          </p>
        </div>

        <div className="dossier-panel p-4">
          <NixieProgressBar
            label="Global Achievements"
            completed={achStats.overall.completed}
            total={achStats.overall.total}
            size="md"
            showPercent
          />
          <p className="mt-2 font-mono text-[0.6875rem] text-[var(--text-muted)]">
            Account-wide across all runs
          </p>
        </div>
      </div>

      {/* Base Game vs. DLC Split Comparison Strip */}
      <section className="dossier-panel p-4 sm:p-5" aria-labelledby="home-segment-heading">
        <h2
          id="home-segment-heading"
          className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]"
        >
          Base Game vs. DLC Expansions
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Base Game Campaign
              </span>
              <span className="nixie-counter text-[0.6875rem] text-[var(--text-muted)]">
                {obtainStats.base.total - obtainStats.base.completed} items left
              </span>
            </div>
            <NixieProgressBar
              label="Obtainables"
              completed={obtainStats.base.completed}
              total={obtainStats.base.total}
              size="sm"
              showPercent
            />
            <NixieProgressBar
              label="Achievements (Global)"
              completed={achStats.base.completed}
              total={achStats.base.total}
              size="sm"
              showPercent
            />
          </div>

          <div className="space-y-3 rounded-xl border border-[var(--pill-dlc-border)]/45 bg-[var(--bg-sidebar)] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  DLC Expansions
                </span>
                <CategoryPill variant="dlc" className="py-0.5 text-[0.625rem]" />
              </div>
              <span className="nixie-counter text-[0.6875rem] text-[var(--text-muted)]">
                {obtainStats.dlc.total - obtainStats.dlc.completed} items left
              </span>
            </div>
            <NixieProgressBar
              label="Obtainables (Two Colonels + Sam's Story)"
              completed={obtainStats.dlc.completed}
              total={obtainStats.dlc.total}
              size="sm"
              showPercent
            />
            <NixieProgressBar
              label="Achievements (Global)"
              completed={achStats.dlc.completed}
              total={achStats.dlc.total}
              size="sm"
              showPercent
            />
          </div>
        </div>
      </section>

      {/* Interactive Charts & Graphs Row */}
      <div className="grid items-stretch gap-5 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <CategoryBreakdownCard
            categories={categoryBreakdown}
            overallCompleted={obtainStats.overall.completed}
            overallTotal={obtainStats.overall.total}
            overallPercent={obtainStats.overall.percent}
          />
        </div>
        <div className="xl:col-span-7">
          <ChapterProgressChart
            chapters={chapterAnalytics}
            onSelectChapter={openObtainablesForChapter}
            onOpenChapterMap={jumpToRegionMap}
          />
        </div>
      </div>

      {/* Readiness Insights & Quick-Jump Workspace Cards */}
      <ReadinessInsightsCard
        obtainStats={obtainStats}
        groupStats={groupStats}
        achStats={achStats}
        missables={missables}
        notesCount={notesCount}
        onOpenObtainables={openObtainables}
        onOpenChapter={openObtainablesForChapter}
        onSetActiveTab={setActiveTab}
      />
    </div>
  );
}
