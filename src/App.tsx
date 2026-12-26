import { useMemo, useState } from 'react';
import {
  Clock,
  DatabaseBackup,
  Home as HomeIcon,
  Map as MapIcon,
  MapPin,
  Settings,
  Trophy,
  UserRound,
} from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { CategoryPill, type PillVariant } from './components/CategoryPill';
import { NixieProgressBar } from './components/NixieProgressBar';
import { ProfileSwitcher } from './components/ProfileSwitcher';
import { SettingsModal } from './components/SettingsModal';
import { SidebarNav } from './components/SidebarNav';
import { TitleBar } from './components/TitleBar';
import { ToastHost } from './components/ToastHost';
import { CHAPTERS, ITEMS, REGION_MAPS } from './data';
import {
  computeAchievementsStats,
  computeObtainablesGroupCounts,
  computeObtainablesStats,
  useProgressStore,
} from './store/useProgressStore';
import { ObtainablesTab } from './tabs/ObtainablesTab';

const ALL_PILL_VARIANTS: PillVariant[] = [
  'diary',
  'postcard',
  'sheet_music',
  'night_hunter_stash',
  'side_item',
  'base_weapon',
  'weapon_upgrade',
  'suit_upgrade',
  'dlc',
  'missable',
];

export function App() {
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeTab = useProgressStore((s) => s.activeTab);
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profiles = useProgressStore((s) => s.profiles);
  const unlockedAchievements = useProgressStore((s) => s.unlockedAchievements);
  const mapPrefs = useProgressStore((s) => s.mapPrefs);
  const mapFocusTarget = useProgressStore((s) => s.mapFocusTarget);
  const setMapFocusTarget = useProgressStore((s) => s.setMapFocusTarget);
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

  const focusedPinInfo = useMemo(() => {
    if (!mapFocusTarget) return null;
    const map = REGION_MAPS[mapFocusTarget.mapId];
    const pin = map?.pins.find((p) => p.id === mapFocusTarget.pinId);
    if (!map || !pin) return null;
    const linked = pin.itemIds
      .map((id) => ITEMS.find((i) => i.id === id)?.name)
      .filter((n): n is string => Boolean(n));
    return { mapName: map.name, pin, linked };
  }, [mapFocusTarget]);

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
            {/* HOME PLACEHOLDER: ANALYTICS DASHBOARD + NIXIE CLOCK (PHASE 4) */}
            {activeTab === 'home' && (
              <section className="dossier-panel p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
                      <HomeIcon className="h-3.5 w-3.5" />
                      Home // Phase 4 Preview
                    </p>
                    <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                      Aurora Field Dossier
                    </h1>
                    <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
                      The full <span className="font-medium text-[var(--text-primary)]">Analytics Dashboard</span> with live chapter/category charts, graphs, and <span className="font-medium text-[var(--text-primary)]">Artyom&apos;s Nixie-Watch Digital Clock</span> arrives in{' '}
                      <span className="font-medium text-[var(--text-primary)]">Phase 4</span>.
                      Open <span className="font-medium text-[var(--text-primary)]">Obtainables</span> in the sidebar to start tracking all {obtainStats.overall.total} items.
                    </p>
                  </div>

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

                {/* Category & Status Pill Legend */}
                <div className="mt-5 space-y-2 border-t border-[var(--border-hairline)] pt-5">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                    Category &amp; Status Pill Legend
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ALL_PILL_VARIANTS.map((variant) => (
                      <CategoryPill key={variant} variant={variant} />
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* OBTAINABLES TAB (OVERALL + COLLECTIBLES + GEAR & MODS) */}
            {activeTab === 'obtainables' && <ObtainablesTab />}

            {/* INTERACTIVE MAP PLACEHOLDER (PHASE 5) */}
            {activeTab === 'map' && (
              <section className="dossier-panel p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
                      <MapIcon className="h-3.5 w-3.5" />
                      Interactive Map // Phase 5 Preview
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
                    </p>
                  </div>

                  {activeMap.segment === 'dlc' && <CategoryPill variant="dlc" />}
                </div>

                {/* Live Locate on Map Handoff Verification Banner */}
                {focusedPinInfo && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--pill-postcard-border)] bg-[var(--pill-postcard-bg)] p-4">
                    <div className="flex items-start gap-2.5 text-xs text-[var(--pill-postcard-text)]">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                      <div className="space-y-0.5">
                        <p className="font-semibold">
                          Locate on Map Target Received: {focusedPinInfo.pin.title}
                        </p>
                        <p className="font-mono text-[var(--text-primary)]">
                          {focusedPinInfo.mapName} · [{focusedPinInfo.pin.x}, {focusedPinInfo.pin.y}] · Pin{' '}
                          {focusedPinInfo.pin.id}
                          {focusedPinInfo.linked.length > 1
                            ? ` (${focusedPinInfo.linked.length} bundled items)`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMapFocusTarget(null)}
                      className="launcher-control h-8 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-card)] px-3 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Clear
                    </button>
                  </div>
                )}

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

            {/* ACHIEVEMENTS PLACEHOLDER (PHASE 6) */}
            {activeTab === 'achievements' && (
              <section className="dossier-panel p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
                      <Trophy className="h-3.5 w-3.5" />
                      Achievements // Phase 6 Preview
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
