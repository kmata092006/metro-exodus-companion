import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  DatabaseBackup,
  FolderOpen,
  Palette,
  Power,
  RotateCcw,
  Settings,
  Sliders,
  X,
} from 'lucide-react';
import { getAutostartEnabled, setAutostartEnabled } from '../services/autostartService';
import { isTauriRuntime, pickExportFolder } from '../services/backupService';
import { useProgressStore } from '../store/useProgressStore';
import type {
  ClockFormat,
  FlashlightMode,
  ObtainedPinsMode,
  ProfileSortOrder,
  ReduceMotionPref,
} from '../types';

type SettingsSectionId = 'general' | 'appearance' | 'defaults' | 'backups' | 'danger';

interface SettingsModalProps {
  open: boolean;
  returnToBackup?: boolean;
  onClose: () => void;
  onResetComplete?: () => void;
}

const SECTIONS: Array<{
  id: SettingsSectionId;
  label: string;
  icon: typeof Settings;
  danger?: boolean;
}> = [
  { id: 'general', label: 'General & Startup', icon: Power },
  { id: 'appearance', label: 'Appearance & Motion', icon: Palette },
  { id: 'defaults', label: 'Tracking & Defaults', icon: Sliders },
  { id: 'backups', label: 'Backups & Storage', icon: DatabaseBackup },
  { id: 'danger', label: 'Danger Zone', icon: AlertTriangle, danger: true },
];

export function SettingsModal({
  open,
  returnToBackup = false,
  onClose,
  onResetComplete,
}: SettingsModalProps) {
  const exportPrefs = useProgressStore((s) => s.exportPrefs);
  const appSettings = useProgressStore((s) => s.appSettings);
  const updateExportPrefs = useProgressStore((s) => s.updateExportPrefs);
  const updateAppSettings = useProgressStore((s) => s.updateAppSettings);
  const resetAllData = useProgressStore((s) => s.resetAllData);
  const pushToast = useProgressStore((s) => s.pushToast);

  const [activeSection, setActiveSection] = useState<SettingsSectionId>(
    returnToBackup ? 'backups' : 'general',
  );
  const [picking, setPicking] = useState(false);
  const [autostartEnabled, setAutostartState] = useState(false);
  const [autostartLoading, setAutostartLoading] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const isNative = isTauriRuntime();

  const wasOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setActiveSection(returnToBackup ? 'backups' : 'general');
      setConfirmResetAll(false);
    } else if (!open && wasOpenRef.current) {
      setConfirmResetAll(false);
    }
    wasOpenRef.current = open;
  }, [open, returnToBackup]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open || !isNative) return;
    let cancelled = false;
    void getAutostartEnabled()
      .then((res) => {
        if (!cancelled) setAutostartState(res.enabled);
      })
      .catch(() => {
        if (!cancelled) setAutostartState(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, isNative]);

  if (!open) return null;

  const hasFolder = Boolean(exportPrefs.exportFolder && exportPrefs.exportFolder.trim());

  const handleToggleAutostart = async (checked: boolean) => {
    if (!isNative) {
      pushToast({
        variant: 'info',
        message: 'Startup autostart is available in the Tauri desktop app.',
      });
      return;
    }
    setAutostartLoading(true);
    try {
      const next = await setAutostartEnabled(checked);
      setAutostartState(next.enabled);
      pushToast({
        variant: 'success',
        message: next.enabled
          ? 'Aurora will now launch automatically on Windows startup.'
          : 'Aurora autostart on startup disabled.',
      });
    } catch (err) {
      pushToast({
        variant: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to update startup autostart setting.',
      });
    } finally {
      setAutostartLoading(false);
    }
  };

  const handleChooseFolder = async (): Promise<string | null> => {
    if (!isNative) {
      pushToast({
        variant: 'info',
        message: 'Native folder selection is available in the Tauri desktop app.',
      });
      return null;
    }

    setPicking(true);
    try {
      const selected = await pickExportFolder(exportPrefs.exportFolder);
      if (selected) {
        updateExportPrefs({ exportFolder: selected });
        pushToast({
          variant: 'success',
          message: `Export folder set to ${selected}`,
        });
      }
      return selected;
    } catch (err) {
      pushToast({
        variant: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to open the Windows folder picker.',
      });
      return null;
    } finally {
      setPicking(false);
    }
  };

  const handleClearFolder = () => {
    updateExportPrefs({ exportFolder: null, rememberExportFolder: false });
    pushToast({
      variant: 'info',
      message: 'Export destination reset to Ask every time.',
    });
  };

  const handleToggleRemember = async (checked: boolean) => {
    if (!checked) {
      updateExportPrefs({ rememberExportFolder: false });
      return;
    }

    if (!hasFolder && isNative) {
      const selected = await handleChooseFolder();
      if (selected) {
        updateExportPrefs({ rememberExportFolder: true });
      }
      return;
    }

    updateExportPrefs({ rememberExportFolder: true });
  };

  const handleConfirmResetAll = () => {
    resetAllData();
    setConfirmResetAll(false);
    if (onResetComplete) {
      onResetComplete();
    } else {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Application Settings"
      onClick={onClose}
      className="launcher-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        data-flashlight-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="launcher-modal-panel flex h-[min(85vh,720px)] w-[min(92vw,960px)] flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--accent-nixie)]">
              <Settings className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                App Settings
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {returnToBackup
                  ? 'Closing Settings will return you to Portable Save Backups.'
                  : 'Configure startup, appearance, tracking defaults, backups, and data.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="crisp-control flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Left-Rail Navigation + Active Settings Panel */}
        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          <nav
            aria-label="Settings categories"
            className="flex shrink-0 gap-1 overflow-x-auto border-b border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3 sm:w-52 sm:flex-col sm:overflow-x-visible sm:border-r sm:border-b-0"
          >
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={`crisp-control flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2.5 rounded-lg border px-3 text-left text-xs font-medium ${
                    isActive
                      ? sec.danger
                        ? 'border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] text-[var(--pill-missable-text)]'
                        : 'border-[var(--pill-diary-border)] bg-[var(--bg-card-hover)] text-[var(--pill-diary-text)]'
                      : sec.danger
                        ? 'border-transparent text-[var(--pill-missable-text)]/80 hover:border-[var(--pill-missable-border)]/50 hover:bg-[var(--pill-missable-bg)]/50 hover:text-[var(--pill-missable-text)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]/80 hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="truncate">{sec.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Content Area */}
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
            {activeSection === 'general' && (
              <section className="space-y-4">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    General &amp; Startup
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Control how Aurora Field Dossier launches and restores your workspace.
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                  <label className="group flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={appSettings.preserveOpenedTab}
                      onChange={(e) =>
                        updateAppSettings({ preserveOpenedTab: e.target.checked })
                      }
                      className="mt-0.5 h-4 w-4 rounded accent-[var(--accent-nixie)]"
                    />
                    <span className="space-y-0.5">
                      <span className="interactive-label-hover block text-xs font-semibold text-[var(--text-primary)]">
                        Preserve opened tab
                      </span>
                      <span className="block text-[0.6875rem] leading-relaxed text-[var(--text-muted)]">
                        Remember the last opened workspace tab and Obtainables subtab across full app restarts. When disabled, Aurora always opens on Home.
                      </span>
                    </span>
                  </label>

                  <div className="border-t border-[var(--border-hairline)] pt-3">
                    <label className="group flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={appSettings.preserveFilters}
                        onChange={(e) =>
                          updateAppSettings({ preserveFilters: e.target.checked })
                        }
                        className="mt-0.5 h-4 w-4 rounded accent-[var(--accent-nixie)]"
                      />
                      <span className="space-y-0.5">
                        <span className="interactive-label-hover block text-xs font-semibold text-[var(--text-primary)]">
                          Preserve selected filters
                        </span>
                        <span className="block text-[0.6875rem] leading-relaxed text-[var(--text-muted)]">
                          Remember the last selected filters for Obtainables, Achievements, and Map pins across app restarts and map switches. When disabled, Obtainables, Achievements, and Map pins reset to show all items on launch (and Map pins reset when switching maps).
                        </span>
                      </span>
                    </label>
                  </div>

                  <div className="border-t border-[var(--border-hairline)] pt-3">
                    <label
                      className={`group flex items-start gap-3 ${
                        autostartLoading ? 'opacity-60' : 'cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={autostartEnabled}
                        disabled={autostartLoading}
                        onChange={(e) => void handleToggleAutostart(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-[var(--accent-nixie)]"
                      />
                      <span className="space-y-0.5">
                        <span className="interactive-label-hover block text-xs font-semibold text-[var(--text-primary)]">
                          Run Aurora when computer starts
                        </span>
                        <span className="block text-[0.6875rem] leading-relaxed text-[var(--text-muted)]">
                          Automatically launch Aurora Field Dossier when you sign in to Windows.
                        </span>
                      </span>
                    </label>

                    {!isNative && (
                      <p className="mt-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 text-[0.6875rem] text-[var(--text-muted)]">
                        Running in browser dev preview — Windows startup registration is active in <span className="font-mono text-[var(--text-secondary)]">npm run tauri dev</span> and packaged builds.
                      </p>
                    )}
                  </div>
                </div>
              </section>
            )}

            {activeSection === 'appearance' && (
              <section className="space-y-4">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Appearance &amp; Motion
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Personalize Artyom&apos;s Nixie-watch display and in-app animation behavior.
                  </p>
                </div>

                <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                  {/* Clock Format */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Nixie Clock Format
                    </p>
                    <p className="text-[0.6875rem] text-[var(--text-muted)]">
                      Choose between 24-hour military readout and 12-hour AM/PM display.
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Nixie Clock format"
                      className="grid grid-cols-2 gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] p-1"
                    >
                      {(
                        [
                          { id: '24h', label: '24-Hour (14:30:00)' },
                          { id: '12h', label: '12-Hour (02:30:00 PM)' },
                        ] as Array<{ id: ClockFormat; label: string }>
                      ).map((opt) => {
                        const active = appSettings.clockFormat === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateAppSettings({ clockFormat: opt.id })}
                            className={`crisp-control min-h-[34px] cursor-pointer rounded-md border px-3 text-xs font-medium ${
                              active
                                ? 'border-[var(--pill-diary-border)] bg-[var(--bg-card-hover)] text-[var(--pill-diary-text)]'
                                : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]/80 hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Visual Effects & Motion (3-Tier) */}
                  <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Visual Effects &amp; Motion
                    </p>
                    <p className="text-[0.6875rem] text-[var(--text-muted)]">
                      Full keeps all animations and glows; Minimal removes kinetic motion while keeping Flashlight and subtle hover glows; No Effects forces instant UI and disables Flashlight.
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Visual effects and motion tier"
                      className="grid grid-cols-3 gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] p-1"
                    >
                      {(
                        [
                          { id: 'full', label: 'Full Effects' },
                          { id: 'minimal', label: 'Minimal Effects' },
                          { id: 'none', label: 'No Effects (Instant)' },
                        ] as Array<{ id: ReduceMotionPref; label: string }>
                      ).map((opt) => {
                        const active = appSettings.reduceMotion === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateAppSettings({ reduceMotion: opt.id })}
                            className={`crisp-control min-h-[34px] cursor-pointer rounded-md border px-2 text-xs font-medium ${
                              active
                                ? 'border-[var(--pill-diary-border)] bg-[var(--bg-card-hover)] text-[var(--pill-diary-text)]'
                                : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]/80 hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cursor Flashlight Effect */}
                  <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-4">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Cursor Flashlight Effect
                    </p>
                    <p className="text-[0.6875rem] text-[var(--text-muted)]">
                      Choose where the soft white cursor spotlight appears. Darker nested inner wells (chart wells, chapter lists, map canvas) stay excluded.
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Cursor flashlight effect"
                      className={`grid grid-cols-3 gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] p-1 ${
                        appSettings.reduceMotion === 'none' ? 'opacity-55' : ''
                      }`}
                    >
                      {(
                        [
                          { id: 'home', label: 'Home Header Only' },
                          { id: 'all', label: 'All Containers' },
                          { id: 'off', label: 'Off' },
                        ] as Array<{ id: FlashlightMode; label: string }>
                      ).map((opt) => {
                        const lockedOff = appSettings.reduceMotion === 'none';
                        const active = lockedOff
                          ? opt.id === 'off'
                          : appSettings.flashlightMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={lockedOff}
                            onClick={() => updateAppSettings({ flashlightMode: opt.id })}
                            className={`crisp-control min-h-[34px] rounded-md border px-2 text-xs font-medium ${
                              lockedOff ? 'cursor-not-allowed' : 'cursor-pointer'
                            } ${
                              active
                                ? 'border-[var(--pill-diary-border)] bg-[var(--bg-card-hover)] text-[var(--pill-diary-text)]'
                                : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]/80 hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    <label
                      className={`group flex items-center gap-2.5 pt-1 text-xs ${
                        appSettings.reduceMotion === 'none' ||
                        appSettings.flashlightMode === 'off'
                          ? 'cursor-not-allowed text-[var(--text-muted)] opacity-60'
                          : 'cursor-pointer text-[var(--text-secondary)]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={appSettings.flashlightIncludeModals}
                        disabled={
                          appSettings.reduceMotion === 'none' ||
                          appSettings.flashlightMode === 'off'
                        }
                        onChange={(e) =>
                          updateAppSettings({ flashlightIncludeModals: e.target.checked })
                        }
                        className="h-4 w-4 rounded accent-[var(--accent-nixie)]"
                      />
                      <span className="interactive-label-hover">
                        Also illuminate popups &amp; modals
                      </span>
                    </label>

                    {appSettings.reduceMotion === 'none' && (
                      <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 text-[0.6875rem] text-[var(--text-muted)]">
                        Cursor Flashlight is locked off while <span className="font-semibold text-[var(--text-secondary)]">No Effects (Instant)</span> is selected. Switch to <span className="font-semibold text-[var(--text-secondary)]">Minimal Effects</span> or <span className="font-semibold text-[var(--text-secondary)]">Full Effects</span> to enable it.
                      </p>
                    )}
                  </div>
                </div>
              </section>
            )}

            {activeSection === 'defaults' && (
              <section className="space-y-4">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Tracking &amp; Defaults
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Set initial startup defaults for Achievements and the Interactive Map.
                  </p>
                </div>

                <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                  <label className="group flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={appSettings.defaultMaskHidden}
                      onChange={(e) =>
                        updateAppSettings({ defaultMaskHidden: e.target.checked })
                      }
                      className="mt-0.5 h-4 w-4 rounded accent-[var(--accent-nixie)]"
                    />
                    <span className="space-y-0.5">
                      <span className="interactive-label-hover block text-xs font-semibold text-[var(--text-primary)]">
                        Mask hidden achievements by default
                      </span>
                      <span className="block text-[0.6875rem] leading-relaxed text-[var(--text-muted)]">
                        Hide spoiler descriptions on locked secret achievements when opening the Achievements tab.
                      </span>
                    </span>
                  </label>

                  <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Default map obtained pins mode
                    </p>
                    <p className="text-[0.6875rem] text-[var(--text-muted)]">
                      Controls how already-obtained pins display on startup across all 6 maps.
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Default map obtained pins mode"
                      className="grid grid-cols-3 gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] p-1"
                    >
                      {(
                        [
                          { id: 'show', label: 'Show' },
                          { id: 'dim', label: 'Dim' },
                          { id: 'hide', label: 'Hide' },
                        ] as Array<{ id: ObtainedPinsMode; label: string }>
                      ).map((opt) => {
                        const active = appSettings.defaultObtainedPinsMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() =>
                              updateAppSettings({ defaultObtainedPinsMode: opt.id })
                            }
                            className={`crisp-control min-h-[34px] cursor-pointer rounded-md border px-3 text-xs font-medium ${
                              active
                                ? 'border-[var(--pill-diary-border)] bg-[var(--bg-card-hover)] text-[var(--pill-diary-text)]'
                                : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]/80 hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Default Profile Sort Order */}
                  <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Default Profile Sort Order
                    </p>
                    <p className="text-[0.6875rem] text-[var(--text-muted)]">
                      Sets how playthrough runs are ordered inside the Profiles modal.
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Default profile sort order"
                      className="grid grid-cols-2 gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] p-1 sm:grid-cols-4"
                    >
                      {(
                        [
                          { id: 'created', label: 'Date Created' },
                          { id: 'updated', label: 'Date Updated' },
                          { id: 'alphabetical', label: 'Alphabetical' },
                          { id: 'progress', label: 'Progress' },
                        ] as Array<{ id: ProfileSortOrder; label: string }>
                      ).map((opt) => {
                        const active = appSettings.profileSortOrder === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateAppSettings({ profileSortOrder: opt.id })}
                            className={`crisp-control min-h-[34px] cursor-pointer rounded-md border px-2 text-xs font-medium ${
                              active
                                ? 'border-[var(--pill-diary-border)] bg-[var(--bg-card-hover)] text-[var(--pill-diary-text)]'
                                : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]/80 hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeSection === 'backups' && (
              <section className="space-y-4">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Backups &amp; Storage
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Choose a default Windows folder for exported{' '}
                    <span className="font-mono text-[var(--text-secondary)]">.json</span> progress backups.
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
                  <div className="flex items-center gap-2">
                    <div
                      title={hasFolder ? exportPrefs.exportFolder ?? '' : 'Ask every time'}
                      className="flex h-10 min-w-0 flex-1 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3"
                    >
                      <span
                        className={`select-text truncate font-mono text-xs ${
                          hasFolder ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {hasFolder ? exportPrefs.exportFolder : 'Ask every time'}
                      </span>
                    </div>

                    {hasFolder && (
                      <button
                        type="button"
                        onClick={handleClearFolder}
                        aria-label="Clear saved export folder"
                        title="Clear folder"
                        className="launcher-control flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--pill-missable-border)] hover:text-[var(--pill-missable-text)]"
                      >
                        <X className="h-4 w-4" strokeWidth={2} />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={picking}
                      onClick={() => void handleChooseFolder()}
                      className="launcher-control inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-card)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)] hover:text-[var(--accent-nixie)] disabled:opacity-50"
                    >
                      <FolderOpen className="h-3.5 w-3.5" strokeWidth={2} />
                      {picking ? 'Opening…' : 'Change...'}
                    </button>
                  </div>

                  <label className="group flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-[var(--text-secondary)]">
                    <input
                      type="checkbox"
                      checked={exportPrefs.rememberExportFolder}
                      onChange={(e) => void handleToggleRemember(e.target.checked)}
                      className="h-4 w-4 rounded accent-[var(--accent-nixie)]"
                    />
                    <span className="interactive-label-hover">
                      Save destination for future exports (don&apos;t ask every time)
                    </span>
                  </label>

                  {!isNative && (
                    <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 text-[0.6875rem] text-[var(--text-muted)]">
                      Running in browser dev preview — native folder picking and direct disk writes are active when running via <span className="font-mono text-[var(--text-secondary)]">npm run tauri dev</span>.
                    </p>
                  )}
                </div>
              </section>
            )}

            {activeSection === 'danger' && (
              <section className="space-y-4">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-[var(--pill-missable-text)]">
                    Danger Zone
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Permanent destructive actions affecting all local Aurora Field Dossier data.
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)]/45 p-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                      Reset All Aurora Data
                    </h4>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      Wipes all playthrough profiles, obtainables, field notes, global achievements, and preferences back to clean defaults. You will be prompted to create a fresh profile immediately afterward. Export a JSON backup first if you want a copy.
                    </p>
                  </div>

                  {!confirmResetAll ? (
                    <button
                      type="button"
                      onClick={() => setConfirmResetAll(true)}
                      className="launcher-control inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] px-4 text-xs font-semibold text-[var(--pill-missable-text)] hover:bg-[var(--accent-missable)] hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset All Aurora Data
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--pill-missable-border)] bg-[var(--bg-chrome)]/80 px-3.5 py-2.5">
                      <span className="text-xs font-medium text-[var(--pill-missable-text)]">
                        Are you sure? This cannot be undone without a backup.
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmResetAll(false)}
                          className="launcher-control h-8 cursor-pointer rounded-md border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmResetAll}
                          className="launcher-control h-8 cursor-pointer rounded-md bg-[var(--accent-missable)] px-3 text-xs font-semibold text-white hover:brightness-110"
                        >
                          Confirm Wipe &amp; Reset
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-6 py-3">
          <span className="font-mono text-[0.6875rem] text-[var(--text-muted)]">
            {returnToBackup ? 'Returning to Portable Save Backups on close' : 'All changes auto-save locally'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="crisp-control min-h-[36px] cursor-pointer rounded-lg border border-[var(--border-hover)] bg-[var(--bg-card)] px-4 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
          >
            {returnToBackup ? 'Done & Return to Backups' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
}
