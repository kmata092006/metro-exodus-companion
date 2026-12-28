import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Layers,
  Map as MapIcon,
  StickyNote,
  Trophy,
  Wrench,
} from 'lucide-react';
import type {
  AchievementsStats,
  MissablesStats,
  ObtainablesGroupStats,
  ObtainablesStats,
} from '../../store/progressStats';
import type { ActiveTab, ObtainablesSubtab } from '../../store/useProgressStore';

interface ReadinessInsightsCardProps {
  obtainStats: ObtainablesStats;
  groupStats: ObtainablesGroupStats;
  achStats: AchievementsStats;
  missables: MissablesStats;
  notesCount: number;
  onOpenObtainables: (subtab?: ObtainablesSubtab) => void;
  onOpenChapter: (chapterId: string) => void;
  onSetActiveTab: (tab: ActiveTab) => void;
}

export function ReadinessInsightsCard({
  obtainStats,
  groupStats,
  achStats,
  missables,
  notesCount,
  onOpenObtainables,
  onOpenChapter,
  onSetActiveTab,
}: ReadinessInsightsCardProps) {
  const baseRemaining = Math.max(0, obtainStats.base.total - obtainStats.base.completed);
  const dlcRemaining = Math.max(0, obtainStats.dlc.total - obtainStats.dlc.completed);
  const allMissablesSecured = missables.remaining === 0;

  return (
    <div className="space-y-5">
      {/* Campaign vs. DLC & Readiness Insights Panel (Static) */}
      <section className="dossier-panel p-5" aria-labelledby="home-readiness-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="home-readiness-heading"
              className="text-sm font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Readiness Insights
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Remaining missables, segment backlog, and active profile field notes
            </p>
          </div>

          {allMissablesSecured ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--pill-suit-border)] bg-[var(--pill-suit-bg)] px-2.5 py-1 text-xs font-medium text-[var(--pill-suit-text)]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              All Missables Secured
            </span>
          ) : (
            <span className="category-pill category-pill--missable">
              <AlertTriangle className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>{missables.remaining} Missable Remaining</span>
            </span>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Segment Remaining Summary — 3-col row above on < lg, vertical strips beside Missables on lg+ */}
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
            <div className="metric-tile metric-tile--amber flex items-center justify-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-4 py-3">
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <Layers className="h-3.5 w-3.5 text-[var(--accent-nixie)]" aria-hidden="true" />
                  <span>Base Left</span>
                </div>
                <p className="nixie-counter mt-2 text-2xl font-bold leading-none text-[var(--text-primary)]">
                  {baseRemaining}
                </p>
                <p className="mt-1 font-mono text-[0.6875rem] text-[var(--text-muted)]">
                  of {obtainStats.base.total} items
                </p>
              </div>
            </div>

            <div className="metric-tile metric-tile--cyan flex items-center justify-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-4 py-3">
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <Layers className="h-3.5 w-3.5 text-[var(--pill-dlc-text)]" aria-hidden="true" />
                  <span>DLC Left</span>
                </div>
                <p className="nixie-counter mt-2 text-2xl font-bold leading-none text-[var(--pill-dlc-text)]">
                  {dlcRemaining}
                </p>
                <p className="mt-1 font-mono text-[0.6875rem] text-[var(--text-muted)]">
                  of {obtainStats.dlc.total} items
                </p>
              </div>
            </div>

            <div className="metric-tile metric-tile--olive flex items-center justify-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-4 py-3">
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <StickyNote className="h-3.5 w-3.5 text-[var(--pill-diary-text)]" aria-hidden="true" />
                  <span>Field Notes</span>
                </div>
                <p className="nixie-counter mt-2 text-2xl font-bold leading-none text-[var(--text-primary)]">
                  {notesCount}
                </p>
                <p className="mt-1 font-mono text-[0.6875rem] text-[var(--text-muted)]">
                  saved in run
                </p>
              </div>
            </div>
          </div>

          {/* Scrollable Missables Watchlist (All remaining missable items) */}
          <div className="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3.5 lg:col-span-8">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Missable Items Tracker
              </span>
              <span className="nixie-counter text-xs font-semibold text-[var(--text-primary)]">
                {missables.completed} / {missables.total} Secured
              </span>
            </div>

            {allMissablesSecured ? (
              <div className="flex flex-1 items-center gap-2 rounded-lg border border-[var(--pill-suit-border)]/40 bg-[var(--pill-suit-bg)]/60 px-3 py-3 text-xs text-[var(--pill-suit-text)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Every flagged missable item in the active playthrough is checked off.
                </span>
              </div>
            ) : (
              <div className="lg:relative lg:min-h-0 lg:flex-1">
                <ul className="grid max-h-[196px] gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:absolute lg:inset-0 lg:max-h-none lg:content-start">
                  {missables.remainingItems.map(({ item, chapterName }) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onOpenChapter(item.chapterId)}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-2 text-left hover:border-[var(--pill-missable-border)] hover:bg-[var(--bg-card-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-medium text-[var(--text-primary)]">
                            {item.name}
                          </span>
                          <span className="block truncate font-mono text-[0.625rem] text-[var(--text-muted)]">
                            {chapterName}
                          </span>
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--pill-missable-text)]" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick-Jump Workspace Cards (Interactive) */}
      <section aria-labelledby="home-quick-jump-heading">
        <h2
          id="home-quick-jump-heading"
          className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]"
        >
          Quick Jump Workspaces
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <button
            type="button"
            onClick={() => onOpenObtainables('all')}
            className="dossier-card-interactive flex cursor-pointer flex-col justify-between gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]"
          >
            <div className="flex items-center justify-between">
              <ClipboardList className="h-4 w-4 text-[var(--accent-nixie)]" strokeWidth={2} />
              <ArrowRight className="action-icon-nudge h-3.5 w-3.5 text-[var(--text-muted)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Overall Obtainables</p>
              <p className="nixie-counter mt-0.5 text-xs text-[var(--text-secondary)]">
                {obtainStats.overall.completed} / {obtainStats.overall.total}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenObtainables('collectibles')}
            className="dossier-card-interactive flex cursor-pointer flex-col justify-between gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]"
          >
            <div className="flex items-center justify-between">
              <BookOpen className="h-4 w-4 text-[var(--pill-diary-text)]" strokeWidth={2} />
              <ArrowRight className="action-icon-nudge h-3.5 w-3.5 text-[var(--text-muted)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Collectibles</p>
              <p className="nixie-counter mt-0.5 text-xs text-[var(--text-secondary)]">
                {groupStats.collectibles.completed} / {groupStats.collectibles.total}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenObtainables('gear-mods')}
            className="dossier-card-interactive flex cursor-pointer flex-col justify-between gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]"
          >
            <div className="flex items-center justify-between">
              <Wrench className="h-4 w-4 text-[var(--pill-weapon-text)]" strokeWidth={2} />
              <ArrowRight className="action-icon-nudge h-3.5 w-3.5 text-[var(--text-muted)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Gear &amp; Mods</p>
              <p className="nixie-counter mt-0.5 text-xs text-[var(--text-secondary)]">
                {groupStats.gearMods.completed} / {groupStats.gearMods.total}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSetActiveTab('map')}
            className="dossier-card-interactive flex cursor-pointer flex-col justify-between gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]"
          >
            <div className="flex items-center justify-between">
              <MapIcon className="h-4 w-4 text-[var(--pill-postcard-text)]" strokeWidth={2} />
              <ArrowRight className="action-icon-nudge h-3.5 w-3.5 text-[var(--text-muted)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Interactive Map</p>
              <p className="nixie-counter mt-0.5 text-xs text-[var(--text-secondary)]">
                6 Regions
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSetActiveTab('achievements')}
            className="dossier-card-interactive flex cursor-pointer flex-col justify-between gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]"
          >
            <div className="flex items-center justify-between">
              <Trophy className="h-4 w-4 text-[var(--pill-suit-text)]" strokeWidth={2} />
              <ArrowRight className="action-icon-nudge h-3.5 w-3.5 text-[var(--text-muted)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Achievements</p>
              <p className="nixie-counter mt-0.5 text-xs text-[var(--text-secondary)]">
                {achStats.overall.completed} / {achStats.overall.total} Global
              </p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
