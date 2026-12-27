import { useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { NixieProgressBar } from './components/NixieProgressBar';
import { ProfileSwitcher } from './components/ProfileSwitcher';
import { SettingsModal } from './components/SettingsModal';
import { SidebarNav } from './components/SidebarNav';
import { TitleBar } from './components/TitleBar';
import { ToastHost } from './components/ToastHost';
import { computeAchievementsStats, useProgressStore } from './store/useProgressStore';
import { HomeTab } from './tabs/HomeTab';
import { InteractiveMapTab } from './tabs/InteractiveMapTab';
import { ObtainablesTab } from './tabs/ObtainablesTab';

export function App() {
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeTab = useProgressStore((s) => s.activeTab);
  const unlockedAchievements = useProgressStore((s) => s.unlockedAchievements);
  const setActiveTab = useProgressStore((s) => s.setActiveTab);

  const achStats = useMemo(
    () => computeAchievementsStats(unlockedAchievements),
    [unlockedAchievements],
  );

  const isMapView = activeTab === 'map';

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--bg-chrome)] text-[var(--text-primary)]">
      <TitleBar
        onOpenProfiles={() => setProfilesOpen(true)}
        onOpenBackup={() => setBackupOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <SidebarNav />

        <main
          className={
            isMapView
              ? 'flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--bg-chrome)] p-4 sm:p-5'
              : 'min-w-0 flex-1 overflow-y-auto bg-[var(--bg-chrome)] p-5 sm:p-6'
          }
        >
          {isMapView ? (
            <div className="flex h-full min-h-0 w-full flex-col">
              <InteractiveMapTab />
            </div>
          ) : (
            <div className="mx-auto max-w-5xl space-y-5">
              {/* HOME TAB: ANALYTICS DASHBOARD & ARTYOM'S NIXIE CLOCK */}
              {activeTab === 'home' && (
                <HomeTab
                  onOpenProfiles={() => setProfilesOpen(true)}
                  onOpenBackup={() => setBackupOpen(true)}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}

              {/* OBTAINABLES TAB (OVERALL + COLLECTIBLES + GEAR & MODS) */}
              {activeTab === 'obtainables' && <ObtainablesTab />}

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
          )}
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
