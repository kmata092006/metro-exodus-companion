import { useState } from 'react';
import { BackupModal } from './components/BackupModal';
import { ProfileSwitcher } from './components/ProfileSwitcher';
import { SettingsModal } from './components/SettingsModal';
import { SidebarNav } from './components/SidebarNav';
import { TitleBar } from './components/TitleBar';
import { ToastHost } from './components/ToastHost';
import { useProgressStore } from './store/useProgressStore';
import { AchievementsTab } from './tabs/AchievementsTab';
import { HomeTab } from './tabs/HomeTab';
import { InteractiveMapTab } from './tabs/InteractiveMapTab';
import { ObtainablesTab } from './tabs/ObtainablesTab';

export function App() {
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeTab = useProgressStore((s) => s.activeTab);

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

              {/* ACHIEVEMENTS TAB (GLOBAL 68 ACHIEVEMENTS) */}
              {activeTab === 'achievements' && <AchievementsTab />}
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
