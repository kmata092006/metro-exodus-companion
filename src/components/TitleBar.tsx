import { useEffect, useState } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Copy, Minus, Square, X } from 'lucide-react';

function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false);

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

  return (
    <header className="flex h-11 w-full shrink-0 select-none items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-chrome)]">
      <div
        data-tauri-drag-region
        onDoubleClick={() => void handleToggleMaximize()}
        className="flex h-full min-w-0 flex-1 items-center gap-3 px-4"
      >
        <span
          data-tauri-drag-region
          aria-hidden="true"
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)]"
          style={{ boxShadow: 'var(--glow-nixie-subtle)' }}
        >
          <span
            data-tauri-drag-region
            className="h-2 w-2 rounded-full bg-[var(--accent-nixie)]"
          />
        </span>

        <div
          data-tauri-drag-region
          className="flex min-w-0 items-center gap-2.5"
        >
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
      </div>

      <div className="flex h-full shrink-0 items-center">
        <button
          type="button"
          onClick={() => void handleMinimize()}
          aria-label="Minimize window"
          title="Minimize"
          className="launcher-control flex h-11 w-12 items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus-visible:z-10 focus-visible:outline-offset-[-2px]"
        >
          <Minus className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <button
          type="button"
          onClick={() => void handleToggleMaximize()}
          aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
          title={isMaximized ? 'Restore' : 'Maximize'}
          className="launcher-control flex h-11 w-12 items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus-visible:z-10 focus-visible:outline-offset-[-2px]"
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
          className="launcher-control flex h-11 w-12 items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--accent-missable)] hover:text-white focus-visible:z-10 focus-visible:outline-offset-[-2px]"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </header>
  );
}
