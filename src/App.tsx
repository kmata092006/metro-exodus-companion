import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ClipboardCheck,
  Clock,
  DatabaseBackup,
  Home as HomeIcon,
  Map as MapIcon,
  Search,
  Settings,
  Trophy,
  UserRound,
  Wrench,
} from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { CategoryPill, type PillVariant } from './components/CategoryPill';
import { NixieProgressBar } from './components/NixieProgressBar';
import { ProfileSwitcher } from './components/ProfileSwitcher';
import { SettingsModal } from './components/SettingsModal';
import { SidebarNav } from './components/SidebarNav';
import { TitleBar } from './components/TitleBar';
import { ToastHost } from './components/ToastHost';
import { ACHIEVEMENTS, CHAPTERS, ITEMS, REGION_MAPS } from './data';
import {
  computeAchievementsStats,
  computeObtainablesGroupCounts,
  computeObtainablesStats,
  useProgressStore,
  type ObtainablesSubtab,
} from './store/useProgressStore';

const ALL_PILL_VARIANTS: PillVariant[] = [
  'diary',
  'postcard',
  'sheet_music',
  'weapon_upgrade',
  'suit_upgrade',
  'side_item',
  'dlc',
  'missable',
];

const SAMPLE_ITEMS = [
  ITEMS.find((i) => i.id === 'moscow-diary-01'),
  ITEMS.find((i) => i.id === 'volga-side-guitar'),
  ITEMS.find((i) => i.id === 'vladivostok-melody-01'),
].filter((item): item is NonNullable<typeof item> => Boolean(item));

const SAMPLE_ACHIEVEMENT = ACHIEVEMENTS.find((a) => a.id === 'exodus') ?? ACHIEVEMENTS[0];

const SUBTAB_META: Record<
  ObtainablesSubtab,
  { title: string; subtitle: string; badge: string }
> = {
  all: {
    title: 'All Obtainables',
    subtitle:
      'Combined overall tracker with cascading Collectibles vs. Gear & Mods filters arrives in Phase 3.',
    badge: 'Overall View',
  },
  collectibles: {
    title: 'Collectibles Checklist',
    subtitle:
      'Dedicated Diaries, Postcards, Sheet Music, Stashes & Crew view with 4-card breakdown and inline notes arrives in Phase 3.',
    badge: 'Collectibles Subtab',
  },
  'gear-mods': {
    title: 'Gear & Mods Checklist',
    subtitle:
      'Dedicated Suit, Utility, Base Weapons, and Weapon Mods view with slot/weapon tags and inline notes arrives in Phase 3.',
    badge: 'Gear & Mods Subtab',
  },
};

export function App() {
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeTab = useProgressStore((s) => s.activeTab);
  const obtainablesSubtab = useProgressStore((s) => s.obtainablesSubtab);
  const setObtainablesSubtab = useProgressStore((s) => s.setObtainablesSubtab);
  const globalSearchQuery = useProgressStore((s) => s.globalSearchQuery);
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profiles = useProgressStore((s) => s.profiles);
  const unlockedAchievements = useProgressStore((s) => s.unlockedAchievements);
  const mapPrefs = useProgressStore((s) => s.mapPrefs);
  const toggleItem = useProgressStore((s) => s.toggleItem);
  const toggleAchievement = useProgressStore((s) => s.toggleAchievement);
  const updateMapPrefs = useProgressStore((s) => s.updateMapPrefs);
  const setActiveTab = useProgressStore((s) => s.setActiveTab);

  const activeProfile = profiles[activeProfileId];
  const obtainedItems = activeProfile?.obtainedItems;

  const obtainStats = useMemo(
    () => computeObtainablesStats(obtainedItems ?? {}),
    [obtainedItems],
  );
  const groupStats = useMemo(
    () => computeObtainablesGroupCounts(obtainedItems ?? {}),
    [obtainedItems],
  );
  const achStats = useMemo(
    () => computeAchievementsStats(unlockedAchievements),
    [unlockedAchievements],
  );

  const activeMap = REGION_MAPS[mapPrefs.activeMapId] ?? REGION_MAPS['the-volga'];
  const activeMapChapter = CHAPTERS.find((c) => c.id === activeMap.chapterId);
  const activeMapStat = obtainStats.byChapter[activeMap.chapterId] ?? {
    completed: 0,
    total: 0,
    percent: 0,
  };

  const activeSubtabMeta = SUBTAB_META[obtainablesSubtab];

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--bg-chrome)] text-[var(--text-primary)]">
      <TitleBar
        onOpenProfiles={() => setProfilesOpen(true)}
        onOpenBackup={() => setBackupOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <SidebarNav />

        <main className="min-w-0 flex-1 overflow-y-auto bg-[var(--bg-chrome)] p-5 sm:p-6">
          <div className="mx-auto max-w-5xl space-y-5">
            {globalSearchQuery.trim() && (
              <div className="flex items-center gap-2.5 rounded-xl border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] px-4 py-2.5 text-xs text-[var(--pill-diary-text)]">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Global search query active:{' '}
                  <strong className="font-mono text-[var(--text-primary)]">
                    &ldquo;{globalSearchQuery}&rdquo;
                  </strong>{' '}
                  — search redesign &amp; cross-tab routing are scheduled for Phase 7.
                </span>
              </div>
            )}

            {/* HOME PLACEHOLDER: ANALYTICS DASHBOARD + NIXIE CLOCK */}
            {activeTab === 'home' && (
              <>
                <section className="dossier-panel p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
                        <HomeIcon className="h-3.5 w-3.5" />
                        Phase 2 Shell // Home Preview
                      </p>
                      <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                        Aurora Field Dossier
                      </h1>
                      <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
                        The full <span className="font-medium text-[var(--text-primary)]">Analytics Dashboard</span> with live chapter/category charts, graphs, and <span className="font-medium text-[var(--text-primary)]">Artyom&apos;s Nixie-Watch Digital Clock</span> arrives in{' '}
                        <span className="font-medium text-[var(--text-primary)]">Phase 4</span>.
                      </p>
                    </div>

                    {/* Reserved Nixie Clock Slot + Quick Actions */}
                    <div className="flex flex-col items-end gap-2.5">
                      <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3 py-1.5 font-mono text-xs text-[var(--text-muted)]">
                        <Clock className="h-3.5 w-3.5 text-[var(--accent-nixie)]" />
                        <span>Nixie Clock · Phase 4</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setProfilesOpen(true)}
                          className="launcher-control inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
                        >
                          <UserRound className="h-3.5 w-3.5 text-[var(--accent-nixie)]" />
                          Profiles
                        </button>
                        <button
                          type="button"
                          onClick={() => setBackupOpen(true)}
                          className="launcher-control inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
                        >
                          <DatabaseBackup className="h-3.5 w-3.5 text-[var(--pill-weapon-text)]" />
                          Backups
                        </button>
                        <button
                          type="button"
                          onClick={() => setSettingsOpen(true)}
                          className="launcher-control inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
                        >
                          <Settings className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                          Settings
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Live Progress Meters */}
                  <div className="mt-6 grid gap-4 border-t border-[var(--border-hairline)] pt-5 md:grid-cols-3">
                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                      <NixieProgressBar
                        label={`Overall (${activeProfile?.name ?? 'Active Run'})`}
                        completed={obtainStats.overall.completed}
                        total={obtainStats.overall.total}
                        size="lg"
                        showPercent
                      />
                    </div>
                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                      <NixieProgressBar
                        label="Base Game Items"
                        completed={obtainStats.base.completed}
                        total={obtainStats.base.total}
                        size="lg"
                        showPercent
                      />
                    </div>
                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                      <NixieProgressBar
                        label="DLC Expansion Items"
                        completed={obtainStats.dlc.completed}
                        total={obtainStats.dlc.total}
                        size="lg"
                        showPercent
                      />
                    </div>
                  </div>

                  {/* Category & Status Pills Legend */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-5">
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-[var(--text-secondary)]">
                        Category &amp; Status Pill Legend
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {ALL_PILL_VARIANTS.map((variant) => (
                          <CategoryPill key={variant} variant={variant} />
                        ))}
                      </div>
                    </div>

                    <div className="w-full max-w-[14rem] space-y-1.5">
                      <NixieProgressBar
                        label="100% Complete State"
                        completed={10}
                        total={10}
                        size="md"
                      />
                    </div>
                  </div>
                </section>

                {/* Phase 2 Interactive State & Persistence Smoke Test Strip */}
                <section className="dossier-panel p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
                    <div>
                      <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                        State &amp; Persistence Smoke Test
                      </h2>
                      <p className="text-xs text-[var(--text-muted)]">
                        Only these clickable rows lift on hover — static panels stay calm. Toggle entries to verify per-run vs. global auto-save.
                      </p>
                    </div>
                    <span className="font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      Removed in Phase 3
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    {SAMPLE_ITEMS.map((item) => {
                      const checked = Boolean(obtainedItems?.[item.id]);
                      const chapterName = CHAPTERS.find((c) => c.id === item.chapterId)?.name ?? item.chapterId;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleItem(item.id)}
                          aria-pressed={checked}
                          className={`dossier-card-interactive flex min-h-[56px] w-full items-center gap-3 p-3.5 text-left ${
                            checked ? 'border-[var(--pill-suit-border)] opacity-80' : ''
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              checked
                                ? 'border-[var(--accent-completed)] bg-[var(--accent-completed)] text-white'
                                : 'border-[var(--border-hover)] bg-[var(--bg-chrome)]'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.75} />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-sm font-medium ${
                                checked
                                  ? 'text-[var(--text-secondary)] line-through'
                                  : 'text-[var(--text-primary)]'
                              }`}
                            >
                              {item.name}
                            </p>
                            <p className="truncate text-xs text-[var(--text-muted)]">
                              {chapterName} · Per-profile item
                            </p>
                          </div>
                          <CategoryPill variant={item.category} showIcon={false} />
                        </button>
                      );
                    })}

                    {SAMPLE_ACHIEVEMENT && (() => {
                      const unlocked = Boolean(unlockedAchievements[SAMPLE_ACHIEVEMENT.id]);
                      return (
                        <button
                          type="button"
                          onClick={() => toggleAchievement(SAMPLE_ACHIEVEMENT.id)}
                          aria-pressed={unlocked}
                          className={`dossier-card-interactive flex min-h-[56px] w-full items-center gap-3 p-3.5 text-left ${
                            unlocked ? 'border-[var(--pill-suit-border)] opacity-80' : ''
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              unlocked
                                ? 'border-[var(--accent-completed)] bg-[var(--accent-completed)] text-white'
                                : 'border-[var(--border-hover)] bg-[var(--bg-chrome)]'
                            }`}
                          >
                            {unlocked && <Check className="h-3.5 w-3.5" strokeWidth={2.75} />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-sm font-medium ${
                                unlocked
                                  ? 'text-[var(--text-secondary)] line-through'
                                  : 'text-[var(--text-primary)]'
                              }`}
                            >
                              {SAMPLE_ACHIEVEMENT.name}
                            </p>
                            <p className="truncate text-xs text-[var(--text-muted)]">
                              Global achievement · Persists across all profiles
                            </p>
                          </div>
                          <Trophy
                            className={`h-4 w-4 shrink-0 ${
                              unlocked ? 'text-[var(--pill-suit-text)]' : 'text-[var(--accent-nixie)]'
                            }`}
                          />
                        </button>
                      );
                    })()}
                  </div>
                </section>
              </>
            )}

            {/* OBTAINABLES PLACEHOLDER (OVERALL + COLLECTIBLES + GEAR & MODS) */}
            {activeTab === 'obtainables' && (
              <section className="dossier-panel p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      Phase 2 Shell // {activeSubtabMeta.badge}
                    </p>
                    <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                      {activeSubtabMeta.title}
                    </h1>
                    <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
                      {activeSubtabMeta.subtitle}
                    </p>
                  </div>

                  {/* Quick Subtab Switcher Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-1">
                    <button
                      type="button"
                      onClick={() => setObtainablesSubtab('all')}
                      className={`launcher-control inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium ${
                        obtainablesSubtab === 'all'
                          ? 'bg-[var(--bg-card-hover)] text-[var(--accent-nixie)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      All ({obtainStats.overall.total})
                    </button>
                    <button
                      type="button"
                      onClick={() => setObtainablesSubtab('collectibles')}
                      className={`launcher-control inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium ${
                        obtainablesSubtab === 'collectibles'
                          ? 'bg-[var(--bg-card-hover)] text-[var(--accent-nixie)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Collectibles ({groupStats.collectibles.total})
                    </button>
                    <button
                      type="button"
                      onClick={() => setObtainablesSubtab('gear-mods')}
                      className={`launcher-control inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium ${
                        obtainablesSubtab === 'gear-mods'
                          ? 'bg-[var(--bg-card-hover)] text-[var(--accent-nixie)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      Gear &amp; Mods ({groupStats.gearMods.total})
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 border-t border-[var(--border-hairline)] pt-5 md:grid-cols-3">
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                    <NixieProgressBar
                      label="All Obtainables"
                      completed={obtainStats.overall.completed}
                      total={obtainStats.overall.total}
                      size="lg"
                      showPercent
                    />
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                    <NixieProgressBar
                      label="Collectibles"
                      completed={groupStats.collectibles.completed}
                      total={groupStats.collectibles.total}
                      size="lg"
                      showPercent
                    />
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                    <NixieProgressBar
                      label="Gear & Mods"
                      completed={groupStats.gearMods.completed}
                      total={groupStats.gearMods.total}
                      size="lg"
                      showPercent
                    />
                  </div>
                </div>
              </section>
            )}

            {/* INTERACTIVE MAP PLACEHOLDER */}
            {activeTab === 'map' && (
              <section className="dossier-panel p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
                      <MapIcon className="h-3.5 w-3.5" />
                      Phase 2 Shell // Interactive Map Preview
                    </p>
                    <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                      {activeMap.name}
                    </h1>
                    <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
                      The interactive Leaflet{' '}
                      <code className="rounded bg-[var(--bg-chrome)] px-1.5 py-0.5 font-mono text-xs text-[var(--pill-postcard-text)]">
                        L.CRS.Simple
                      </code>{' '}
                      map viewer, bundled pin popups, and collapsible POI drawer will be built in{' '}
                      <span className="font-medium text-[var(--text-primary)]">Phase 5</span>.
                      Try clicking regions in the sidebar Quick-Jump list to verify store routing.
                    </p>
                  </div>

                  {activeMap.segment === 'dlc' && <CategoryPill variant="dlc" />}
                </div>

                <div className="mt-6 grid gap-3 border-t border-[var(--border-hairline)] pt-5 sm:grid-cols-4">
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3.5">
                    <p className="text-xs text-[var(--text-muted)]">Canvas Bounds</p>
                    <p className="nixie-counter mt-1 text-base font-semibold text-[var(--text-primary)]">
                      {activeMap.bounds[0]}×{activeMap.bounds[1]}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3.5">
                    <p className="text-xs text-[var(--text-muted)]">Obtainable Pins</p>
                    <p className="nixie-counter mt-1 text-base font-semibold text-[var(--accent-nixie)]">
                      {activeMap.pins.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3.5">
                    <p className="text-xs text-[var(--text-muted)]">Map-Only POIs</p>
                    <p className="nixie-counter mt-1 text-base font-semibold text-[var(--text-primary)]">
                      {activeMap.pois.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3.5">
                    <p className="text-xs text-[var(--text-muted)]">Region Items</p>
                    <p className="nixie-counter mt-1 text-base font-semibold text-[var(--pill-suit-text)]">
                      {activeMapStat.completed}/{activeMapStat.total}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-[var(--text-primary)]">
                      Persisted Map Preference: Hide Completed Pins
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Chapter: {activeMapChapter?.name ?? activeMap.chapterId} · Asset:{' '}
                      <span className="font-mono">{activeMap.imagePath}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateMapPrefs({ hideCompletedPins: !mapPrefs.hideCompletedPins })
                    }
                    aria-pressed={mapPrefs.hideCompletedPins}
                    className={`launcher-control min-h-[38px] rounded-lg border px-3.5 text-xs font-semibold ${
                      mapPrefs.hideCompletedPins
                        ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                        : 'border-[var(--border-hover)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {mapPrefs.hideCompletedPins ? 'Hidden: ON' : 'Hidden: OFF'}
                  </button>
                </div>
              </section>
            )}

            {/* ACHIEVEMENTS PLACEHOLDER */}
            {activeTab === 'achievements' && (
              <section className="dossier-panel p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
                      <Trophy className="h-3.5 w-3.5" />
                      Phase 2 Shell // Achievements Preview
                    </p>
                    <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                      Achievements Tracker (Global)
                    </h1>
                    <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
                      Achievements are stored globally at the root of{' '}
                      <code className="rounded bg-[var(--bg-chrome)] px-1.5 py-0.5 font-mono text-xs text-[var(--pill-diary-text)]">
                        UserProgressSave
                      </code>{' '}
                      so unlocks persist across every playthrough profile. The full achievement tracker with Chapter/DLC/NG+/Hidden filter pills arrives in{' '}
                      <span className="font-medium text-[var(--text-primary)]">Phase 6</span>.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('home')}
                    className="launcher-control min-h-[40px] rounded-lg border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
                  >
                    Back to Home
                  </button>
                </div>

                <div className="mt-6 grid gap-4 border-t border-[var(--border-hairline)] pt-5 md:grid-cols-3">
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                    <NixieProgressBar
                      label="Total Achievements"
                      completed={achStats.overall.completed}
                      total={achStats.overall.total}
                      size="lg"
                      showPercent
                    />
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                    <NixieProgressBar
                      label="Base Game"
                      completed={achStats.base.completed}
                      total={achStats.base.total}
                      size="lg"
                      showPercent
                    />
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                    <NixieProgressBar
                      label="DLC (Two Colonels + Sam's Story)"
                      completed={achStats.dlc.completed}
                      total={achStats.dlc.total}
                      size="lg"
                      showPercent
                    />
                  </div>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>

      <ProfileSwitcher open={profilesOpen} onClose={() => setProfilesOpen(false)} />
      <BackupModal
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ToastHost />
    </div>
  );
}

export default App;
