import { useEffect, useState } from 'react';
import { BackupModal } from './components/BackupModal';
import { CommandPalette } from './components/CommandPalette';
import { OnboardingProfileModal, ProfileSwitcher } from './components/ProfileSwitcher';
import { SettingsModal } from './components/SettingsModal';
import { SidebarNav } from './components/SidebarNav';
import { TitleBar } from './components/TitleBar';
import { ToastHost } from './components/ToastHost';
import { useEffectsTier } from './hooks/useReducedMotion';
import { useProgressStore } from './store/useProgressStore';
import { AchievementsTab } from './tabs/AchievementsTab';
import { HomeTab } from './tabs/HomeTab';
import { InteractiveMapTab } from './tabs/InteractiveMapTab';
import { ObtainablesTab } from './tabs/ObtainablesTab';

export function App() {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsReturnTarget, setSettingsReturnTarget] = useState<'backup' | null>(null);

  const activeTab = useProgressStore((s) => s.activeTab);
  const obtainablesSubtab = useProgressStore((s) => s.obtainablesSubtab);
  const profiles = useProgressStore((s) => s.profiles);
  const flashlightMode = useProgressStore((s) => s.appSettings.flashlightMode);
  const flashlightIncludeModals = useProgressStore(
    (s) => s.appSettings.flashlightIncludeModals,
  );
  const effectsTier = useEffectsTier();

  const needsOnboarding = Object.keys(profiles).length === 0;
  const isMapView = activeTab === 'map';

  // Sync 3-tier Visual Effects & Motion mode onto document root
  useEffect(() => {
    document.documentElement.dataset.effects = effectsTier;
    if (effectsTier === 'none') {
      document.documentElement.dataset.reduceMotion = 'always';
    } else {
      delete document.documentElement.dataset.reduceMotion;
    }
  }, [effectsTier]);

  // Sync Cursor Flashlight settings onto document root
  useEffect(() => {
    document.documentElement.dataset.flashlight = flashlightMode;
    document.documentElement.dataset.flashlightModals = String(flashlightIncludeModals);
  }, [flashlightMode, flashlightIncludeModals]);

  // Continuous rAF-throttled flashlight tracking across neighboring .dossier-panel & modal surfaces
  useEffect(() => {
    const FLASHLIGHT_RADIUS = 320;
    const LED_MAX_RANGE = 340;
    const isEnabled = flashlightMode !== 'off' && effectsTier !== 'none';
    const litElements = new Set<HTMLElement>();
    let lastClockBoost = 0;

    const clearElement = (el: HTMLElement) => {
      el.style.setProperty('--panel-spot-opacity', '0');
      if (el.hasAttribute('data-home-header')) {
        el.style.setProperty('--spotlight-opacity', '0');
      }
      litElements.delete(el);
    };

    const resetAllTargets = () => {
      litElements.forEach((el) => clearElement(el));
      if (lastClockBoost !== 0) {
        const clockEl = document.getElementById('nixie-clock-wrap');
        if (clockEl) clockEl.style.setProperty('--led-boost', '0');
        lastClockBoost = 0;
      }
    };

    if (!isEnabled) {
      resetAllTargets();
      return;
    }

    let rafId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const updateTargets = () => {
      rafId = null;
      const openModals = document.querySelectorAll<HTMLElement>('[data-flashlight-modal="true"]');
      const hasOpenModal = openModals.length > 0;
      const viewportH = window.innerHeight;

      // Determine active targets — when a modal is open, never mutate blurred background panels
      let targets: NodeListOf<HTMLElement> | HTMLElement[];
      if (hasOpenModal) {
        targets = flashlightIncludeModals ? openModals : [];
      } else if (flashlightMode === 'all') {
        targets = document.querySelectorAll<HTMLElement>('.dossier-panel');
      } else if (flashlightMode === 'home') {
        targets = document.querySelectorAll<HTMLElement>('[data-home-header="true"]');
      } else {
        targets = [];
      }

      // PASS 1 (READS ONLY): batch getBoundingClientRect() to avoid forced synchronous layout
      const toLight: Array<{
        el: HTMLElement;
        localX: string;
        localY: string;
        isHomeHeader: boolean;
      }> = [];
      const nextLitSet = new Set<HTMLElement>();

      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (
          rect.width === 0 ||
          rect.height === 0 ||
          rect.bottom < -FLASHLIGHT_RADIUS ||
          rect.top > viewportH + FLASHLIGHT_RADIUS
        ) {
          return;
        }
        const dx = Math.max(rect.left - lastX, 0, lastX - rect.right);
        const dy = Math.max(rect.top - lastY, 0, lastY - rect.bottom);
        if (Math.hypot(dx, dy) <= FLASHLIGHT_RADIUS) {
          nextLitSet.add(el);
          toLight.push({
            el,
            localX: `${lastX - rect.left}px`,
            localY: `${lastY - rect.top}px`,
            isHomeHeader: el.hasAttribute('data-home-header'),
          });
        }
      });

      const clockEl = hasOpenModal ? null : document.getElementById('nixie-clock-wrap');
      let nextClockBoost = 0;
      if (clockEl) {
        const cRect = clockEl.getBoundingClientRect();
        if (cRect.width > 0 && cRect.height > 0) {
          const cdx = Math.max(cRect.left - lastX, 0, lastX - cRect.right);
          const cdy = Math.max(cRect.top - lastY, 0, lastY - cRect.bottom);
          nextClockBoost = Math.max(0, Math.min(1, 1 - Math.hypot(cdx, cdy) / LED_MAX_RANGE));
        }
      }

      // PASS 2 (WRITES ONLY): clear only elements transitioning out, update only lit elements
      litElements.forEach((el) => {
        if (!nextLitSet.has(el)) {
          clearElement(el);
        }
      });

      for (const item of toLight) {
        item.el.style.setProperty('--panel-spot-x', item.localX);
        item.el.style.setProperty('--panel-spot-y', item.localY);
        item.el.style.setProperty('--panel-spot-opacity', '1');
        if (item.isHomeHeader) {
          item.el.style.setProperty('--spotlight-x', item.localX);
          item.el.style.setProperty('--spotlight-y', item.localY);
          item.el.style.setProperty('--spotlight-opacity', '1');
        }
        litElements.add(item.el);
      }

      if (clockEl) {
        const rounded = Math.round(nextClockBoost * 1000) / 1000;
        if (rounded !== lastClockBoost) {
          clockEl.style.setProperty('--led-boost', rounded.toFixed(3));
          lastClockBoost = rounded;
        }
      } else if (lastClockBoost !== 0) {
        const bgClock = document.getElementById('nixie-clock-wrap');
        if (bgClock) bgClock.style.setProperty('--led-boost', '0');
        lastClockBoost = 0;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateTargets);
      }
    };

    const handlePointerLeave = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      resetAllTargets();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      resetAllTargets();
    };
  }, [flashlightMode, flashlightIncludeModals, effectsTier]);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette (disabled during fresh onboarding)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (needsOnboarding) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => {
          const next = !prev;
          if (next) {
            setProfilesOpen(false);
            setBackupOpen(false);
            setSettingsOpen(false);
            setSettingsReturnTarget(null);
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [needsOnboarding]);

  const handleOpenCommandPalette = () => {
    if (needsOnboarding) return;
    setProfilesOpen(false);
    setBackupOpen(false);
    setSettingsOpen(false);
    setSettingsReturnTarget(null);
    setCommandPaletteOpen(true);
  };

  const handleOpenProfiles = () => {
    setCommandPaletteOpen(false);
    setBackupOpen(false);
    setSettingsOpen(false);
    setSettingsReturnTarget(null);
    setProfilesOpen(true);
  };

  const handleOpenBackup = () => {
    setCommandPaletteOpen(false);
    setProfilesOpen(false);
    setSettingsOpen(false);
    setSettingsReturnTarget(null);
    setBackupOpen(true);
  };

  const handleOpenSettingsStandalone = () => {
    setCommandPaletteOpen(false);
    setProfilesOpen(false);
    setBackupOpen(false);
    setSettingsReturnTarget(null);
    setSettingsOpen(true);
  };

  const handleOpenSettingsFromBackup = () => {
    setBackupOpen(false);
    setSettingsReturnTarget('backup');
    setSettingsOpen(true);
  };

  const handleCloseSettings = () => {
    setSettingsOpen(false);
    if (settingsReturnTarget === 'backup') {
      setSettingsReturnTarget(null);
      setBackupOpen(true);
    }
  };

  const handleResetComplete = () => {
    setSettingsOpen(false);
    setBackupOpen(false);
    setProfilesOpen(false);
    setSettingsReturnTarget(null);
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--bg-chrome)] text-[var(--text-primary)]">
      <TitleBar
        onOpenCommandPalette={handleOpenCommandPalette}
        onOpenProfiles={handleOpenProfiles}
        onOpenBackup={handleOpenBackup}
        onOpenSettings={handleOpenSettingsStandalone}
        disableWorkspaceActions={needsOnboarding}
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
            <div key="tab-map" className="tab-panel-enter flex h-full min-h-0 w-full flex-col">
              <InteractiveMapTab />
            </div>
          ) : (
            <div
              key={
                activeTab === 'obtainables'
                  ? `tab-obtainables-${obtainablesSubtab}`
                  : `tab-${activeTab}`
              }
              className="tab-panel-enter mx-auto max-w-5xl space-y-5"
            >
              {/* HOME TAB: ANALYTICS DASHBOARD & ARTYOM'S NIXIE CLOCK */}
              {activeTab === 'home' && (
                <HomeTab
                  onOpenProfiles={() => setProfilesOpen(true)}
                  onOpenBackup={() => setBackupOpen(true)}
                  onOpenSettings={handleOpenSettingsStandalone}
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

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenProfiles={handleOpenProfiles}
        onOpenBackup={handleOpenBackup}
        onOpenSettings={handleOpenSettingsStandalone}
      />
      <ProfileSwitcher open={profilesOpen} onClose={() => setProfilesOpen(false)} />
      <BackupModal
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        onOpenSettings={handleOpenSettingsFromBackup}
      />
      <SettingsModal
        open={settingsOpen}
        returnToBackup={settingsReturnTarget === 'backup'}
        onClose={handleCloseSettings}
        onResetComplete={handleResetComplete}
      />
      <OnboardingProfileModal open={needsOnboarding} />
      <ToastHost />
    </div>
  );
}

export default App;
