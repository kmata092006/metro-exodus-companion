import { useEffect, useState } from 'react';
import { FolderOpen, Settings, X } from 'lucide-react';
import { isTauriRuntime, pickExportFolder } from '../services/backupService';
import { useProgressStore } from '../store/useProgressStore';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const exportPrefs = useProgressStore((s) => s.exportPrefs);
  const updateExportPrefs = useProgressStore((s) => s.updateExportPrefs);
  const pushToast = useProgressStore((s) => s.pushToast);

  const [picking, setPicking] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isNative = isTauriRuntime();
  const hasFolder = Boolean(exportPrefs.exportFolder && exportPrefs.exportFolder.trim());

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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Application Settings"
      onClick={onClose}
      className="launcher-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="launcher-modal-panel flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--accent-nixie)]">
              <Settings className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                App Settings
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Configure desktop preferences and backup export behavior.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="launcher-control flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Settings Sections */}
        <div className="space-y-4 overflow-y-auto p-6">
          {/* Backup Export Destination Section */}
          <section className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
            <div className="space-y-0.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Backup Export Destination
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Choose a default Windows folder for exported{' '}
                <span className="font-mono text-[var(--text-secondary)]">.json</span> progress backups.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div
                title={hasFolder ? exportPrefs.exportFolder ?? '' : 'Ask every time'}
                className="flex h-10 min-w-0 flex-1 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3"
              >
                <span
                  className={`truncate font-mono text-xs ${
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
                  className="launcher-control flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--pill-missable-border)] hover:text-[var(--pill-missable-text)]"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              )}

              <button
                type="button"
                disabled={picking}
                onClick={() => void handleChooseFolder()}
                className="launcher-control inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-card)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)] hover:text-[var(--accent-nixie)] disabled:opacity-50"
              >
                <FolderOpen className="h-3.5 w-3.5" strokeWidth={2} />
                {picking ? 'Opening…' : 'Change...'}
              </button>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={exportPrefs.rememberExportFolder}
                onChange={(e) => void handleToggleRemember(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--accent-nixie)]"
              />
              <span>Save destination for future exports (don&apos;t ask every time)</span>
            </label>

            {!isNative && (
              <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 text-[0.6875rem] text-[var(--text-muted)]">
                Running in browser dev preview — native folder picking and direct disk writes are active when running via <span className="font-mono text-[var(--text-secondary)]">npm run tauri dev</span>.
              </p>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="launcher-control min-h-[36px] rounded-lg border border-[var(--border-hover)] bg-[var(--bg-card)] px-4 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
