import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  DatabaseBackup,
  Download,
  FileJson,
  Upload,
  X,
} from 'lucide-react';
import {
  exportProgressBackup,
  readBackupFile,
  validateProgressBackup,
  type BackupSummary,
} from '../services/backupService';
import {
  computeAchievementsStats,
  computeObtainablesStats,
  useProgressStore,
} from '../store/useProgressStore';
import type { UserProgressSave } from '../types';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
}

export function BackupModal({ open, onClose, onOpenSettings }: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);

  const profiles = useProgressStore((s) => s.profiles);
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const unlockedAchievements = useProgressStore((s) => s.unlockedAchievements);
  const exportPrefs = useProgressStore((s) => s.exportPrefs);
  const updatedAt = useProgressStore((s) => s.updatedAt);
  const getSerializableSave = useProgressStore((s) => s.getSerializableSave);
  const importProgress = useProgressStore((s) => s.importProgress);
  const pushToast = useProgressStore((s) => s.pushToast);

  const [isDragging, setIsDragging] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<{
    data: UserProgressSave;
    summary: BackupSummary;
    filename: string;
  } | null>(null);

  const activeProfile = profiles[activeProfileId];
  const currentObtainStats = useMemo(
    () => computeObtainablesStats(activeProfile?.obtainedItems ?? {}),
    [activeProfile?.obtainedItems],
  );
  const currentAchStats = useMemo(
    () => computeAchievementsStats(unlockedAchievements),
    [unlockedAchievements],
  );

  useEffect(() => {
    if (!open) {
      dragDepthRef.current = 0;
      setIsDragging(false);
      setExporting(false);
      setImportError(null);
      setPendingImport(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const destinationLabel =
    exportPrefs.rememberExportFolder && exportPrefs.exportFolder
      ? exportPrefs.exportFolder
      : 'Ask every time';

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const result = await exportProgressBackup(getSerializableSave());
      if (result.status === 'saved') {
        const message =
          result.mode === 'browser'
            ? `Downloaded backup "${result.path}"`
            : `Saved backup to ${result.path}`;
        pushToast({ variant: 'success', message });
      } else if (result.status === 'error') {
        pushToast({ variant: 'error', message: `Export failed: ${result.error}` });
      }
    } finally {
      setExporting(false);
    }
  };

  const handleFile = async (file: File) => {
    setImportError(null);
    setPendingImport(null);

    try {
      const text = await readBackupFile(file);
      const result = validateProgressBackup(text);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      setPendingImport({
        data: result.data,
        summary: result.summary,
        filename: file.name,
      });
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Unable to read the selected backup file.',
      );
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current += 1;
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    void handleFile(file);
  };

  const handleConfirmImport = () => {
    if (!pendingImport) return;
    importProgress(pendingImport.data);
    setPendingImport(null);
    setImportError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Backup and Restore Progress"
      onClick={onClose}
      className="launcher-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        data-flashlight-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="launcher-modal-panel flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--pill-weapon-border)] bg-[var(--pill-weapon-bg)] text-[var(--pill-weapon-text)]">
              <DatabaseBackup className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Portable Save Backups
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Export or restore all playthrough profiles, achievements, and map preferences.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close backup modal"
            className="launcher-control flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-6">
          {/* Export Section */}
          <section className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Export Progress (.json)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Last updated {new Date(updatedAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExport()}
                className="launcher-control inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-nixie)] px-4 text-xs font-semibold text-[#0E0F12] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Download className="h-4 w-4" strokeWidth={2.25} />
                {exporting ? 'Exporting…' : 'Export JSON'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2">
                <p className="text-[0.6875rem] text-[var(--text-muted)]">Profiles</p>
                <p className="nixie-counter text-sm font-semibold text-[var(--text-primary)]">
                  {Object.keys(profiles).length}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2">
                <p className="text-[0.6875rem] text-[var(--text-muted)]">Active Run</p>
                <p className="nixie-counter text-sm font-semibold text-[var(--accent-nixie)]">
                  {currentObtainStats.overall.completed}/{currentObtainStats.overall.total}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2">
                <p className="text-[0.6875rem] text-[var(--text-muted)]">Achievements</p>
                <p className="nixie-counter text-sm font-semibold text-[var(--pill-suit-text)]">
                  {currentAchStats.overall.completed}/{currentAchStats.overall.total}
                </p>
              </div>
            </div>

            {/* Subtle Export Destination Line */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5 text-xs">
              <p className="min-w-0 flex-1 truncate text-[var(--text-muted)]">
                Destination:{' '}
                <span
                  title={destinationLabel}
                  className="font-mono text-[var(--text-secondary)]"
                >
                  {destinationLabel}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="launcher-control shrink-0 cursor-pointer text-xs font-medium text-[var(--accent-nixie)] hover:underline"
              >
                Change in Settings
              </button>
            </div>
          </section>

          {/* Import Section */}
          <section className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Import Progress (.json)
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Strict schema validation runs before you confirm overwriting local data.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
                e.target.value = '';
              }}
            />

            <div
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              style={isDragging ? { boxShadow: 'var(--glow-nixie)' } : undefined}
              className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-all duration-150 ${
                isDragging
                  ? 'scale-[1.01] border-[var(--accent-nixie)] bg-[var(--pill-diary-bg)]'
                  : 'border-[var(--border-hover)] bg-[var(--bg-card)]/60'
              }`}
            >
              <FileJson
                className={`h-7 w-7 transition-colors duration-150 ${
                  isDragging ? 'text-[var(--accent-nixie)]' : 'text-[var(--text-muted)]'
                }`}
                strokeWidth={1.75}
              />
              {isDragging ? (
                <p className="text-xs font-semibold text-[var(--pill-diary-text)]">
                  Drop JSON backup to preview
                </p>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">
                  Drop a backup <span className="font-mono text-[var(--text-primary)]">.json</span> file here or browse
                </p>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="launcher-control mt-1 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-card)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-nixie)] hover:text-[var(--accent-nixie)]"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={2} />
                Choose File
              </button>
            </div>

            {importError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] p-3 text-xs text-[var(--pill-missable-text)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                <div className="space-y-0.5">
                  <p className="font-semibold">Import Validation Failed</p>
                  <p>{importError}</p>
                </div>
              </div>
            )}

            {pendingImport && (
              <div className="space-y-3 rounded-lg border border-[var(--pill-suit-border)] bg-[var(--pill-suit-bg)]/50 p-3.5">
                <div className="flex items-start gap-2.5 text-xs text-[var(--pill-suit-text)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold">Valid Backup Ready: {pendingImport.filename}</p>
                    <p className="text-[var(--text-secondary)]">
                      {pendingImport.summary.profileCount}{' '}
                      {pendingImport.summary.profileCount === 1 ? 'profile' : 'profiles'} · Active:{' '}
                      <span className="text-[var(--text-primary)]">
                        {pendingImport.summary.activeProfileName}
                      </span>{' '}
                      ({pendingImport.summary.obtainedCount} items) ·{' '}
                      {pendingImport.summary.achievementCount} achievements · Saved{' '}
                      {new Date(pendingImport.summary.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPendingImport(null)}
                    className="launcher-control h-8 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmImport}
                    className="launcher-control h-8 cursor-pointer rounded-lg bg-[var(--accent-completed)] px-3.5 text-xs font-semibold text-white hover:brightness-110"
                  >
                    Overwrite &amp; Import
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
