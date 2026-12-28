import { useEffect, useMemo, useState } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import {
  ChevronDown,
  Copy,
  DatabaseBackup,
  Minus,
  Search,
  Settings,
  Square,
  UserRound,
  X,
} from 'lucide-react';
import { isTauriRuntime } from '../services/backupService';
import { computeObtainablesStats, useProgressStore } from '../store/useProgressStore';
import { ProfileLockGlyph } from './ProfileLockIcon';

interface TitleBarProps {
  onOpenCommandPalette: () => void;
  onOpenProfiles: () => void;
  onOpenBackup: () => void;
  onOpenSettings: () => void;
  disableWorkspaceActions?: boolean;
}

export function TitleBar({
  onOpenCommandPalette,
  onOpenProfiles,
  onOpenBackup,
  onOpenSettings,
  disableWorkspaceActions = false,
}: TitleBarProps) {
  const [isMaximized, setIsMaximized] = useState(false);
  const [hasOpenModal, setHasOpenModal] = useState(false);

  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profiles = useProgressStore((s) => s.profiles);
  const lastSavedAt = useProgressStore((s) => s.lastSavedAt);

  const activeProfile = profiles[activeProfileId];
  const stats = useMemo(
    () => computeObtainablesStats(activeProfile?.obtainedItems ?? {}),
    [activeProfile?.obtainedItems],
  );

  useEffect(() => {
    const syncOpenModal = () => {
      const open = Boolean(document.querySelector('[role="dialog"]'));
      setHasOpenModal(open);
      document.body.dataset.modalOpen = open ? 'true' : 'false';
    };
    syncOpenModal();
    const observer = new MutationObserver(syncOpenModal);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      delete document.body.dataset.modalOpen;
    };
  }, []);

  useEffect(() => {
    if (!isTauriRuntime()) {
      return;
    }

    const appWindow = getCurrentWindow();
    let isMounted = true;
    let unlistenResize: (() => void) | undefined;

    const syncMaximized = async () => {
      try {
        const maximized = await appWindow.isMaximized();
        if (isMounted) {
          setIsMaximized(maximized);
        }
      } catch {
        // Ignore if window state is unavailable during teardown
      }
    };

    void syncMaximized();

    void appWindow
      .onResized(() => {
        void syncMaximized();
      })
      .then((unlisten) => {
        if (isMounted) {
          unlistenResize = unlisten;
        } else {
          unlisten();
        }
      });

    return () => {
      isMounted = false;
      if (unlistenResize) {
        unlistenResize();
      }
    };
  }, []);

  const handleMinimize = async () => {
    if (!isTauriRuntime()) return;
    await getCurrentWindow().minimize();
  };

  const handleToggleMaximize = async () => {
    if (!isTauriRuntime()) return;
    const appWindow = getCurrentWindow();
    await appWindow.toggleMaximize();
    setIsMaximized(await appWindow.isMaximized());
  };

  const handleClose = async () => {
    if (!isTauriRuntime()) return;
    await getCurrentWindow().close();
  };

  const isComplete = stats.overall.total > 0 && stats.overall.completed >= stats.overall.total;

  return (
    <>
      {hasOpenModal && (
        <div
          data-tauri-drag-region
          onDoubleClick={() => void handleToggleMaximize()}
          aria-hidden="true"
          className="fixed top-0 left-0 right-[8.5rem] z-[65] h-[var(--titlebar-height)]"
        />
      )}
      <header className="flex h-[var(--titlebar-height)] w-full shrink-0 select-none items-center gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-chrome)]">
      {/* Left Brand + Flexible Draggable Title Region */}
      <div
        data-tauri-drag-region
        onDoubleClick={() => void handleToggleMaximize()}
        className="flex h-full min-w-0 flex-1 items-center gap-2.5 pl-4 pr-3"
      >
        <span
          data-tauri-drag-region
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)]"
          style={{ boxShadow: 'var(--glow-nixie-subtle)' }}
        >
          <span
            data-tauri-drag-region
            className="h-2 w-2 rounded-full bg-[var(--accent-nixie)]"
          />
        </span>
        <span
          data-tauri-drag-region
          className="truncate text-xs font-semibold tracking-[0.08em] text-[var(--text-primary)]"
        >
          AURORA FIELD DOSSIER
        </span>
        <span
          data-tauri-drag-region
          aria-hidden="true"
          className="hidden h-3 w-px bg-[var(--border-hairline)] sm:inline-block"
        />
        <span
          data-tauri-drag-region
          className="hidden truncate font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--text-muted)] sm:inline-block"
        >
          Metro Exodus Companion
        </span>
      </div>

      {/* Right Utility Controls (Outside Drag Region; reserves right space for floating window controls) */}
      <div className="flex h-full shrink-0 items-center gap-1.5 pr-[8.5rem]">
        {/* Compact Command Palette Trigger */}
        <button
          type="button"
          disabled={disableWorkspaceActions}
          onClick={onOpenCommandPalette}
          aria-label="Open command palette search (Ctrl+K)"
          title="Search everything (Ctrl+K)"
          className="launcher-control flex h-8 cursor-pointer items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-2.5 text-xs text-[var(--text-muted)] hover:border-[var(--accent-nixie)]/60 hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-45 sm:px-3"
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-[var(--accent-nixie)]" strokeWidth={2} />
          <span className="hidden sm:inline">Search…</span>
          <kbd className="hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-1.5 py-0.5 font-mono text-[0.5625rem] text-[var(--text-muted)] lg:inline-block">
            Ctrl K
          </kbd>
        </button>

        {/* Compact Overall Progress + Saved Dot */}
        <div
          title={lastSavedAt ? `Auto-saved at ${new Date(lastSavedAt).toLocaleTimeString()}` : 'Auto-save enabled'}
          className="hidden h-8 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3 md:flex"
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              isComplete ? 'bg-[var(--accent-completed)]' : 'bg-[var(--accent-nixie)]'
            }`}
          />
          <span
            className={`nixie-counter text-xs font-medium ${
              isComplete ? 'text-[var(--pill-suit-text)]' : 'text-[var(--accent-nixie)]'
            }`}
          >
            {stats.overall.completed}/{stats.overall.total}
          </span>
        </div>

        {/* Profile Switcher Trigger */}
        <button
          type="button"
          disabled={disableWorkspaceActions}
          onClick={onOpenProfiles}
          aria-label="Switch playthrough profile"
          className="launcher-control flex h-9 max-w-[13rem] cursor-pointer items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)] disabled:pointer-events-none disabled:opacity-45"
        >
          <UserRound className="h-3.5 w-3.5 shrink-0 text-[var(--accent-nixie)]" strokeWidth={2} />
          <span className="truncate">{activeProfile?.name ?? 'Playthrough'}</span>
          {activeProfile?.lockState === 'protected' && (
            <span
              title="Protected — Reset & Delete blocked; Rename & Duplicate allowed"
              className="inline-flex shrink-0 items-center text-[var(--accent-nixie)]"
            >
              <ProfileLockGlyph lockState="protected" className="h-3 w-3" />
            </span>
          )}
          {activeProfile?.lockState === 'locked' && (
            <span
              title="Profile Locked — Rename, Duplicate, Reset & Delete disabled"
              className="inline-flex shrink-0 items-center text-[var(--accent-missable)]"
            >
              <ProfileLockGlyph lockState="locked" className="h-3 w-3" />
            </span>
          )}
          {activeProfile?.isNewGamePlus && (
            <span className="shrink-0 rounded bg-[var(--pill-dlc-bg)] px-1.5 py-0.5 font-mono text-[0.625rem] font-semibold text-[var(--pill-dlc-text)]">
              NG+
            </span>
          )}
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={2} />
        </button>

        {/* Backup / Data Button */}
        <button
          type="button"
          disabled={disableWorkspaceActions}
          onClick={onOpenBackup}
          aria-label="Open backup and import modal"
          title="Export / Import Backup"
          className="launcher-control flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-45"
        >
          <DatabaseBackup className="h-4 w-4" strokeWidth={1.85} />
        </button>

        {/* Settings Button */}
        <button
          type="button"
          disabled={disableWorkspaceActions}
          onClick={onOpenSettings}
          aria-label="Open app settings"
          title="Settings"
          className="launcher-control flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-45"
        >
          <Settings className="h-4 w-4" strokeWidth={1.85} />
        </button>

        <span aria-hidden="true" className="mx-1 h-5 w-px bg-[var(--border-hairline)]" />
      </div>
    </header>

      {/* Floating Native Window Controls (Always crisp & interactive above blurred modals) */}
      <div className="fixed top-0 right-0 z-[70] flex h-[var(--titlebar-height)] select-none items-center">
        <button
          type="button"
          onClick={() => void handleMinimize()}
          aria-label="Minimize window"
          title="Minimize"
          className="launcher-control flex h-full w-11 cursor-pointer items-center justify-center text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)] focus-visible:z-10 focus-visible:outline-offset-[-2px]"
        >
          <Minus className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <button
          type="button"
          onClick={() => void handleToggleMaximize()}
          aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
          title={isMaximized ? 'Restore' : 'Maximize'}
          className="launcher-control flex h-full w-11 cursor-pointer items-center justify-center text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)] focus-visible:z-10 focus-visible:outline-offset-[-2px]"
        >
          {isMaximized ? (
            <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
          ) : (
            <Square className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleClose()}
          aria-label="Close window"
          title="Close"
          className="launcher-control flex h-full w-11 cursor-pointer items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--accent-missable)] hover:text-white focus-visible:z-10 focus-visible:outline-offset-[-2px]"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </>
  );
}
