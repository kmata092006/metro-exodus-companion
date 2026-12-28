import { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Compass,
  Home,
  Map,
  Trophy,
  Wrench,
} from 'lucide-react';
import { CHAPTERS } from '../data';
import {
  computeAchievementsStats,
  computeObtainablesGroupCounts,
  computeObtainablesStats,
  useProgressStore,
  type ObtainablesSubtab,
} from '../store/useProgressStore';
import { NixieProgressBar } from './NixieProgressBar';

export function SidebarNav() {
  const activeTab = useProgressStore((s) => s.activeTab);
  const obtainablesSubtab = useProgressStore((s) => s.obtainablesSubtab);
  const setActiveTab = useProgressStore((s) => s.setActiveTab);
  const openObtainables = useProgressStore((s) => s.openObtainables);
  const setObtainablesSubtab = useProgressStore((s) => s.setObtainablesSubtab);
  const activeMapId = useProgressStore((s) => s.mapPrefs.activeMapId);
  const jumpToRegionMap = useProgressStore((s) => s.jumpToRegionMap);
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profiles = useProgressStore((s) => s.profiles);
  const unlockedAchievements = useProgressStore((s) => s.unlockedAchievements);

  const [obtainablesExpanded, setObtainablesExpanded] = useState(true);

  const obtainedItems = profiles[activeProfileId]?.obtainedItems ?? {};

  const obtainStats = useMemo(() => computeObtainablesStats(obtainedItems), [obtainedItems]);
  const groupStats = useMemo(
    () => computeObtainablesGroupCounts(obtainedItems),
    [obtainedItems],
  );
  const achStats = useMemo(
    () => computeAchievementsStats(unlockedAchievements),
    [unlockedAchievements],
  );

  const mappedChaptersBase = useMemo(
    () => CHAPTERS.filter((c) => c.hasMap && c.segment === 'base' && c.mapId),
    [],
  );
  const mappedChaptersDlc = useMemo(
    () => CHAPTERS.filter((c) => c.hasMap && c.segment === 'dlc' && c.mapId),
    [],
  );

  const isHomeActive = activeTab === 'home';
  const isObtainablesActive = activeTab === 'obtainables';
  const isObtainablesAllActive = isObtainablesActive && obtainablesSubtab === 'all';
  const isMapActive = activeTab === 'map';
  const isAchievementsActive = activeTab === 'achievements';

  const nestedSubtabs: Array<{
    id: Exclude<ObtainablesSubtab, 'all'>;
    label: string;
    icon: typeof BookOpen;
    completed: number;
    total: number;
  }> = [
    {
      id: 'collectibles',
      label: 'Collectibles',
      icon: BookOpen,
      completed: groupStats.collectibles.completed,
      total: groupStats.collectibles.total,
    },
    {
      id: 'gear-mods',
      label: 'Gear & Mods',
      icon: Wrench,
      completed: groupStats.gearMods.completed,
      total: groupStats.gearMods.total,
    },
  ];

  return (
    <aside
      aria-label="Primary navigation"
      className="flex w-60 shrink-0 flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-sidebar)]"
    >
      {/* Core Navigation */}
      <nav className="space-y-1 p-3">
        <p className="px-3 pb-1.5 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
          Workspace
        </p>

        {/* Home */}
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          aria-current={isHomeActive ? 'page' : undefined}
          className={`launcher-control relative flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-lg px-3 text-left text-sm font-medium ${
            isHomeActive
              ? 'bg-[var(--bg-card-hover)] text-[var(--text-primary)]'
              : 'sidebar-nav-item text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
          }`}
        >
          {isHomeActive && (
            <span
              aria-hidden="true"
              className="sidebar-active-indicator absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-[var(--accent-nixie)]"
              style={{ boxShadow: 'var(--glow-nixie-subtle)' }}
            />
          )}
          <span className="flex min-w-0 items-center gap-2.5">
            <Home
              className={`h-4 w-4 shrink-0 ${
                isHomeActive ? 'text-[var(--accent-nixie)]' : 'text-[var(--text-muted)]'
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="truncate">Home</span>
          </span>
        </button>

        {/* Obtainables (Unified Row Hover + Growing/Glowing Dropdown Arrow) */}
        <div>
          <div
            className={`group/obt relative flex items-center rounded-lg ${
              isObtainablesActive
                ? 'bg-[var(--bg-card-hover)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
            }`}
          >
            {isObtainablesAllActive && (
              <span
                aria-hidden="true"
                className="sidebar-active-indicator absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-[var(--accent-nixie)]"
                style={{ boxShadow: 'var(--glow-nixie-subtle)' }}
              />
            )}

            <button
              type="button"
              onClick={() => {
                openObtainables('all');
                setObtainablesExpanded(true);
              }}
              aria-current={isObtainablesAllActive ? 'page' : undefined}
              className={`flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-l-lg pl-3 pr-1 text-left text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-nixie)] ${
                isObtainablesActive ? '' : 'sidebar-nav-item'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <ClipboardCheck
                  className={`h-4 w-4 shrink-0 ${
                    isObtainablesActive
                      ? 'text-[var(--accent-nixie)]'
                      : 'text-[var(--text-muted)] group-hover/obt:text-[var(--text-primary)]'
                  }`}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span className="truncate">Obtainables</span>
              </span>
              <span
                className={`nixie-counter shrink-0 rounded-md px-1.5 py-0.5 text-[0.6875rem] ${
                  isObtainablesActive
                    ? 'bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                    : 'bg-[var(--bg-chrome)] text-[var(--text-muted)]'
                }`}
              >
                {obtainStats.overall.completed}/{obtainStats.overall.total}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setObtainablesExpanded((prev) => !prev)}
              aria-expanded={obtainablesExpanded}
              aria-label={
                obtainablesExpanded ? 'Collapse obtainables subtabs' : 'Expand obtainables subtabs'
              }
              className="group/chev flex min-h-[44px] w-8 shrink-0 cursor-pointer items-center justify-center rounded-r-lg text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-nixie)]"
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-all duration-200 group-hover/chev:scale-125 group-hover/chev:text-[var(--accent-nixie)] group-hover/chev:drop-shadow-[0_0_6px_rgba(229,154,60,0.75)] motion-reduce:group-hover/chev:scale-100 ${
                  obtainablesExpanded ? 'rotate-0' : '-rotate-90'
                }`}
                strokeWidth={2.25}
              />
            </button>
          </div>

          <div className="sidebar-subnav" data-open={obtainablesExpanded}>
            <div>
              <div className="ml-4 mt-1 space-y-0.5 border-l border-[var(--border-hairline)] pl-2.5">
                {nestedSubtabs.map((sub) => {
                  const Icon = sub.icon;
                  const isSubActive = isObtainablesActive && obtainablesSubtab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setObtainablesSubtab(sub.id)}
                      aria-current={isSubActive ? 'page' : undefined}
                      className={`launcher-control relative flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left text-xs font-medium ${
                        isSubActive
                          ? 'bg-[var(--bg-card-hover)] text-[var(--text-primary)]'
                          : 'sidebar-nav-item text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {isSubActive && (
                        <span
                          aria-hidden="true"
                          className="sidebar-active-indicator absolute top-2 bottom-2 -left-[11px] w-[2px] rounded-full bg-[var(--accent-nixie)]"
                        />
                      )}
                      <span className="flex min-w-0 items-center gap-2">
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isSubActive ? 'text-[var(--accent-nixie)]' : 'text-[var(--text-muted)]'
                          }`}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span className="truncate">{sub.label}</span>
                      </span>
                      <span
                        className={`nixie-counter shrink-0 text-[0.6875rem] ${
                          isSubActive
                            ? 'text-[var(--accent-nixie)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {sub.completed}/{sub.total}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Map */}
        <button
          type="button"
          onClick={() => setActiveTab('map')}
          aria-current={isMapActive ? 'page' : undefined}
          className={`launcher-control relative flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-lg px-3 text-left text-sm font-medium ${
            isMapActive
              ? 'bg-[var(--bg-card-hover)] text-[var(--text-primary)]'
              : 'sidebar-nav-item text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
          }`}
        >
          {isMapActive && (
            <span
              aria-hidden="true"
              className="sidebar-active-indicator absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-[var(--accent-nixie)]"
              style={{ boxShadow: 'var(--glow-nixie-subtle)' }}
            />
          )}
          <span className="flex min-w-0 items-center gap-2.5">
            <Map
              className={`h-4 w-4 shrink-0 ${
                isMapActive ? 'text-[var(--accent-nixie)]' : 'text-[var(--text-muted)]'
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="truncate">Interactive Map</span>
          </span>
          <span
            className={`nixie-counter shrink-0 rounded-md px-1.5 py-0.5 text-[0.6875rem] ${
              isMapActive
                ? 'bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                : 'bg-[var(--bg-chrome)] text-[var(--text-muted)]'
            }`}
          >
            6
          </span>
        </button>

        {/* Achievements */}
        <button
          type="button"
          onClick={() => setActiveTab('achievements')}
          aria-current={isAchievementsActive ? 'page' : undefined}
          className={`launcher-control relative flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-lg px-3 text-left text-sm font-medium ${
            isAchievementsActive
              ? 'bg-[var(--bg-card-hover)] text-[var(--text-primary)]'
              : 'sidebar-nav-item text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
          }`}
        >
          {isAchievementsActive && (
            <span
              aria-hidden="true"
              className="sidebar-active-indicator absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-[var(--accent-nixie)]"
              style={{ boxShadow: 'var(--glow-nixie-subtle)' }}
            />
          )}
          <span className="flex min-w-0 items-center gap-2.5">
            <Trophy
              className={`h-4 w-4 shrink-0 ${
                isAchievementsActive ? 'text-[var(--accent-nixie)]' : 'text-[var(--text-muted)]'
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="truncate">Achievements</span>
          </span>
          <span
            className={`nixie-counter shrink-0 rounded-md px-1.5 py-0.5 text-[0.6875rem] ${
              isAchievementsActive
                ? 'bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                : 'bg-[var(--bg-chrome)] text-[var(--text-muted)]'
            }`}
          >
            {achStats.overall.completed}/{achStats.overall.total}
          </span>
        </button>
      </nav>

      <div className="mx-3 border-t border-[var(--border-hairline)]" />

      {/* Quick-Jump Mapped Regions */}
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <p className="flex items-center gap-1.5 px-3 pb-1.5 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
          <Compass className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
          Quick-Jump Maps
        </p>

        <div className="space-y-0.5">
          {mappedChaptersBase.map((chapter) => {
            const mapId = chapter.mapId!;
            const stat = obtainStats.byChapter[chapter.id] ?? { completed: 0, total: 0, percent: 0 };
            const isSelected = isMapActive && activeMapId === mapId;
            const isComplete = stat.total > 0 && stat.completed >= stat.total;

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => jumpToRegionMap(mapId)}
                className={`launcher-control flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-xs font-medium ${
                  isSelected
                    ? 'bg-[var(--bg-card-hover)] text-[var(--text-primary)]'
                    : 'sidebar-nav-item text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="truncate">{chapter.name}</span>
                <span
                  className={`nixie-counter shrink-0 text-[0.6875rem] ${
                    isComplete
                      ? 'text-[var(--pill-suit-text)]'
                      : isSelected
                        ? 'text-[var(--accent-nixie)]'
                        : 'text-[var(--text-muted)]'
                  }`}
                >
                  {stat.completed}/{stat.total}
                </span>
              </button>
            );
          })}
        </div>

        <div className="my-2 flex items-center gap-2 px-3">
          <span className="h-px flex-1 bg-[var(--border-hairline)]" />
          <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-[var(--pill-dlc-text)]">
            DLC
          </span>
          <span className="h-px flex-1 bg-[var(--border-hairline)]" />
        </div>

        <div className="space-y-0.5">
          {mappedChaptersDlc.map((chapter) => {
            const mapId = chapter.mapId!;
            const stat = obtainStats.byChapter[chapter.id] ?? { completed: 0, total: 0, percent: 0 };
            const isSelected = isMapActive && activeMapId === mapId;
            const isComplete = stat.total > 0 && stat.completed >= stat.total;

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => jumpToRegionMap(mapId)}
                className={`launcher-control flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-xs font-medium ${
                  isSelected
                    ? 'bg-[var(--bg-card-hover)] text-[var(--text-primary)]'
                    : 'sidebar-nav-item text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="truncate">Vladivostok</span>
                <span
                  className={`nixie-counter shrink-0 text-[0.6875rem] ${
                    isComplete
                      ? 'text-[var(--pill-suit-text)]'
                      : isSelected
                        ? 'text-[var(--pill-dlc-text)]'
                        : 'text-[var(--text-muted)]'
                  }`}
                >
                  {stat.completed}/{stat.total}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Campaign / DLC Summary */}
      <div className="space-y-3 border-t border-[var(--border-hairline)] bg-[var(--bg-chrome)]/40 p-4">
        <NixieProgressBar
          label="Base Game"
          completed={obtainStats.base.completed}
          total={obtainStats.base.total}
          size="sm"
        />
        <NixieProgressBar
          label="DLC Expansions"
          completed={obtainStats.dlc.completed}
          total={obtainStats.dlc.total}
          size="sm"
        />
      </div>
    </aside>
  );
}
