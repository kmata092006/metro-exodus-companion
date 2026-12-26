import { useEffect, useMemo, useRef, useState } from 'react';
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

interface TitleBarProps {
  onOpenProfiles: () => void;
  onOpenBackup: () => void;
  onOpenSettings: () => void;
}

export function TitleBar({ onOpenProfiles, onOpenBackup, onOpenSettings }: TitleBarProps) {
  const [isMaximized, setIsMaximized] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const globalSearchQuery = useProgressStore((s) => s.globalSearchQuery);
  const setGlobalSearchQuery = useProgressStore((s) => s.setGlobalSearchQuery);
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profiles = useProgressStore((s) => s.profiles);
  const lastSavedAt = useProgressStore((s) => s.lastSavedAt);

  const activeProfile = profiles[activeProfileId];
  const stats = useMemo(
    () => computeObtainablesStats(activeProfile?.obtainedItems ?? {}),
    [activeProfile?.obtainedItems],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
    <header className="flex h-12 w-full shrink-0 select-none items-center gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-chrome)]">
      {/* Left Brand / Draggable Title Region */}
      <div
        data-tauri-drag-region
        onDoubleClick={() => void handleToggleMaximize()}
        className="flex h-full min-w-0 shrink-0 items-center gap-2.5 pl-4 pr-3"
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
          className="hidden text-xs font-semibold tracking-[0.08em] text-[var(--text-primary)] lg:inline"
        >
          AURORA FIELD DOSSIER
        </span>
      </div>

      {/* Flexible Drag Spacer + Centered Pill Search */}
      <div
        data-tauri-drag-region
        onDoubleClick={() => void handleToggleMaximize()}
        className="flex h-full min-w-0 flex-1 items-center justify-center px-2"
      >
        <div className="relative flex w-full max-w-sm items-center">
          <Search
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--text-muted)]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={globalSearchQuery}
            onChange={(e) => setGlobalSearchQuery(e.target.value)}
            placeholder="Search items, weapons, chapters…"
            aria-label="Global search"
            className="h-8 w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] pl-9 pr-14 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-nixie)] focus:outline-none"
          />
          {globalSearchQuery ? (
            <button
              type="button"
              onClick={() => setGlobalSearchQuery('')}
              aria-label="Clear search"
              className="launcher-control absolute right-2 flex h-5 w-5 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3 w-3" strokeWidth={2.25} />
            </button>
          ) : (
            <span className="pointer-events-none absolute right-2.5 hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono text-[0.625rem] text-[var(--text-muted)] sm:inline-block">
              Ctrl+K
            </span>
          )}
        </div>
      </div>

      {/* Right Utility Controls (Outside Drag Region) */}
      <div className="flex h-full shrink-0 items-center gap-1.5 pr-1">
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
          onClick={onOpenProfiles}
          aria-label="Switch playthrough profile"
          className="launcher-control flex h-9 max-w-[13rem] items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]"
        >
          <UserRound className="h-3.5 w-3.5 shrink-0 text-[var(--accent-nixie)]" strokeWidth={2} />
          <span className="truncate">{activeProfile?.name ?? 'Playthrough'}</span>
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
          onClick={onOpenBackup}
          aria-label="Open backup and import modal"
          title="Export / Import Backup"
          className="launcher-control flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
        >
          <DatabaseBackup className="h-4 w-4" strokeWidth={1.85} />
        </button>

        {/* Settings Button */}
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open app settings"
          title="Settings"
          className="launcher-control flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
        >
          <Settings className="h-4 w-4" strokeWidth={1.85} />
        </button>

        <span aria-hidden="true" className="mx-1 h-5 w-px bg-[var(--border-hairline)]" />

        {/* Native Window Controls */}
        <div className="flex h-full items-center">
          <button
            type="button"
            onClick={() => void handleMinimize()}
            aria-label="Minimize window"
            title="Minimize"
            className="launcher-control flex h-12 w-11 items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus-visible:z-10 focus-visible:outline-offset-[-2px]"
          >
            <Minus className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => void handleToggleMaximize()}
            aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
            title={isMaximized ? 'Restore' : 'Maximize'}
            className="launcher-control flex h-12 w-11 items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus-visible:z-10 focus-visible:outline-offset-[-2px]"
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
            className="launcher-control flex h-12 w-11 items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--accent-missable)] hover:text-white focus-visible:z-10 focus-visible:outline-offset-[-2px]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </header>
  );
}
