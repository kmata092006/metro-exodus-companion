import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Check,
  ChevronDown,
  Copy,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { computeObtainablesStats, useProgressStore } from '../store/useProgressStore';
import type { ProfileLockState, ProfileSortOrder } from '../types';
import { DifficultySelect } from './DifficultySelect';
import { NixieProgressBar } from './NixieProgressBar';
import { ProfileLockGlyph } from './ProfileLockIcon';

const DIFFICULTY_OPTIONS = [
  'Reader',
  'Easy',
  'Normal',
  'Hardcore',
  'Ranger Hardcore',
] as const;

const PROFILE_SORT_OPTIONS: Array<{ id: ProfileSortOrder; label: string }> = [
  { id: 'created', label: 'Date Created' },
  { id: 'updated', label: 'Date Updated' },
  { id: 'alphabetical', label: 'Alphabetical (A–Z)' },
  { id: 'progress', label: 'Completion Progress' },
];

const LOCK_META: Record<
  ProfileLockState,
  {
    label: string;
    tooltip: string;
    className: string;
  }
> = {
  unlocked: {
    label: 'Unlocked',
    tooltip: 'Unlocked — Click to protect profile',
    className:
      'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[#8B949E] hover:border-[var(--border-hover)] hover:text-[#f0f2f5]',
  },
  protected: {
    label: 'Protected',
    tooltip: 'Protected — Reset & Delete blocked; Rename & Duplicate allowed',
    className:
      'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[#E59A3C] hover:brightness-110',
  },
  locked: {
    label: 'Profile Locked',
    tooltip: 'Profile Locked — Rename, Duplicate, Reset & Delete disabled',
    className:
      'border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] text-[#E05252] hover:brightness-110',
  },
};

interface ProfileSwitcherProps {
  open: boolean;
  onClose: () => void;
}

type ConfirmAction =
  | { type: 'reset'; profileId: string }
  | { type: 'delete'; profileId: string }
  | null;

export function ProfileSwitcher({ open, onClose }: ProfileSwitcherProps) {
  const profiles = useProgressStore((s) => s.profiles);
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profileSortOrder = useProgressStore((s) => s.appSettings.profileSortOrder);
  const updateAppSettings = useProgressStore((s) => s.updateAppSettings);
  const switchProfile = useProgressStore((s) => s.switchProfile);
  const createProfile = useProgressStore((s) => s.createProfile);
  const renameProfile = useProgressStore((s) => s.renameProfile);
  const duplicateProfile = useProgressStore((s) => s.duplicateProfile);
  const resetProfile = useProgressStore((s) => s.resetProfile);
  const deleteProfile = useProgressStore((s) => s.deleteProfile);
  const deleteProfiles = useProgressStore((s) => s.deleteProfiles);
  const cycleProfileLock = useProgressStore((s) => s.cycleProfileLock);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDifficulty, setNewDifficulty] = useState<string>('Ranger Hardcore');
  const [newNgPlus, setNewNgPlus] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDifficulty, setEditDifficulty] = useState('');
  const [editNgPlus, setEditNgPlus] = useState(false);

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  useEffect(() => {
    if (!open) {
      setShowCreateForm(false);
      setEditingId(null);
      setConfirmAction(null);
      setSelectedIds(new Set());
      setBulkDeleteOpen(false);
      setSortMenuOpen(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (sortMenuOpen) {
          setSortMenuOpen(false);
        } else if (bulkDeleteOpen) {
          setBulkDeleteOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, bulkDeleteOpen, sortMenuOpen, onClose]);

  useEffect(() => {
    if (!sortMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setSortMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [sortMenuOpen]);

  const profileList = useMemo(() => {
    const list = Object.values(profiles);
    const compareName = (a: (typeof list)[number], b: (typeof list)[number]) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    switch (profileSortOrder) {
      case 'updated':
        return [...list].sort((a, b) => {
          const diff =
            Date.parse(b.updatedAt ?? b.createdAt) - Date.parse(a.updatedAt ?? a.createdAt);
          return diff !== 0 ? diff : compareName(a, b);
        });
      case 'alphabetical':
        return [...list].sort(compareName);
      case 'progress':
        return [...list].sort((a, b) => {
          const diff =
            computeObtainablesStats(b.obtainedItems).overall.completed -
            computeObtainablesStats(a.obtainedItems).overall.completed;
          return diff !== 0 ? diff : compareName(a, b);
        });
      case 'created':
      default:
        return [...list].sort((a, b) => {
          const diff = Date.parse(a.createdAt) - Date.parse(b.createdAt);
          return diff !== 0 ? diff : compareName(a, b);
        });
    }
  }, [profiles, profileSortOrder]);

  if (!open) return null;

  const activeSortLabel =
    PROFILE_SORT_OPTIONS.find((opt) => opt.id === profileSortOrder)?.label ?? 'Date Created';

  // Prune any selected IDs that became locked/protected or were individually deleted
  const validSelectedProfiles = profileList.filter(
    (p) => selectedIds.has(p.id) && (p.lockState ?? 'unlocked') === 'unlocked',
  );
  const selectedCount = validSelectedProfiles.length;

  const toggleSelected = (profileId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(profileId)) next.delete(profileId);
      else next.add(profileId);
      return next;
    });
  };

  const handleConfirmBulkDelete = () => {
    const idsToDelete = validSelectedProfiles.map((p) => p.id);
    const deletingAll = idsToDelete.length >= profileList.length;
    const count = deleteProfiles(idsToDelete);
    setBulkDeleteOpen(false);
    setSelectedIds(new Set());
    if (count > 0 && deletingAll) {
      onClose();
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    createProfile({
      name: trimmed,
      difficulty: newDifficulty,
      isNewGamePlus: newNgPlus,
    });
    setNewName('');
    setNewDifficulty('Ranger Hardcore');
    setNewNgPlus(false);
    setShowCreateForm(false);
  };

  const startEditing = (profileId: string) => {
    const p = profiles[profileId];
    if (!p || p.lockState === 'locked') return;
    setConfirmAction(null);
    setEditingId(profileId);
    setEditName(p.name);
    setEditDifficulty(p.difficulty ?? '');
    setEditNgPlus(Boolean(p.isNewGamePlus));
  };

  const saveEdit = (e: React.FormEvent, profileId: string) => {
    e.preventDefault();
    if (!editName.trim()) return;
    renameProfile(profileId, editName, editDifficulty, editNgPlus);
    setEditingId(null);
  };

  const handleConfirmDelete = (profileId: string) => {
    const wasLast = profileList.length <= 1;
    const deleted = deleteProfile(profileId);
    setConfirmAction(null);
    if (deleted && wasLast) {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Playthrough Profiles"
      onClick={onClose}
      className="launcher-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        data-flashlight-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="launcher-modal-panel flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--accent-nixie)]">
              <UserRound className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Playthrough Profiles
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Obtainables &amp; map pins swap per profile. Achievements stay global.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Compact Profile Sort Control */}
            <div ref={sortMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setSortMenuOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={sortMenuOpen}
                aria-label={`Sort profiles: ${activeSortLabel}`}
                className="crisp-control inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
              >
                <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[var(--accent-nixie)]" strokeWidth={2} />
                <span className="hidden sm:inline">{activeSortLabel}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                    sortMenuOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={2}
                />
              </button>

              {sortMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Sort playthrough profiles"
                  className="launcher-modal-panel absolute right-0 top-[calc(100%+6px)] z-30 w-48 overflow-hidden p-1 shadow-xl"
                >
                  {PROFILE_SORT_OPTIONS.map((opt) => {
                    const selected = opt.id === profileSortOrder;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          updateAppSettings({ profileSortOrder: opt.id });
                          setSortMenuOpen(false);
                        }}
                        className={`crisp-control flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs font-medium ${
                          selected
                            ? 'bg-[var(--pill-diary-bg)] text-[var(--pill-diary-text)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile switcher"
              className="crisp-control flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Profile List */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-6">
          {profileList.map((profile) => {
            const isActive = profile.id === activeProfileId;
            const stats = computeObtainablesStats(profile.obtainedItems);
            const isEditing = editingId === profile.id;
            const lockState: ProfileLockState = profile.lockState ?? 'unlocked';
            const lockInfo = LOCK_META[lockState];
            const isProtectedOrLocked = lockState !== 'unlocked';
            const isFullyLocked = lockState === 'locked';
            const isConfirmReset =
              confirmAction?.type === 'reset' && confirmAction.profileId === profile.id;
            const isConfirmDelete =
              confirmAction?.type === 'delete' && confirmAction.profileId === profile.id;
            const isInteractive = !isActive && !isEditing;

            return (
              <div
                key={profile.id}
                role={isInteractive ? 'button' : undefined}
                tabIndex={isInteractive ? 0 : undefined}
                aria-label={isInteractive ? `Switch to ${profile.name}` : undefined}
                onClick={
                  isInteractive
                    ? () => {
                        switchProfile(profile.id);
                        onClose();
                      }
                    : undefined
                }
                onKeyDown={
                  isInteractive
                    ? (e) => {
                        if (
                          e.target instanceof HTMLInputElement ||
                          e.target instanceof HTMLButtonElement ||
                          e.target instanceof HTMLSelectElement
                        ) {
                          return;
                        }
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          switchProfile(profile.id);
                          onClose();
                        }
                      }
                    : undefined
                }
                className={`rounded-xl border p-4 ${
                  isActive
                    ? 'border-[var(--pill-diary-border)] bg-[var(--bg-card-hover)]'
                    : isEditing
                      ? 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)]'
                      : 'crisp-card cursor-pointer border-[var(--border-hairline)] bg-[var(--bg-sidebar)] hover:border-[var(--accent-nixie)]/60 hover:bg-[var(--bg-card-hover)]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]'
                }`}
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => saveEdit(e, profile.id)}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="space-y-3"
                  >
                    <div className="grid items-start gap-3 sm:grid-cols-2">
                      <label className="flex flex-col gap-1.5 text-xs">
                        <span className="font-medium leading-4 text-[var(--text-secondary)]">
                          Profile Name
                        </span>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          required
                          autoFocus
                          className="input-glow-hover h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3 text-xs leading-none text-[var(--text-primary)] focus:outline-none"
                        />
                      </label>
                      <div className="flex flex-col gap-1.5 text-xs">
                        <span className="font-medium leading-4 text-[var(--text-secondary)]">
                          Difficulty
                        </span>
                        <DifficultySelect
                          value={editDifficulty}
                          options={DIFFICULTY_OPTIONS}
                          includeUnspecified
                          onChange={setEditDifficulty}
                          ariaLabel="Edit profile difficulty"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="group inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={editNgPlus}
                          onChange={(e) => setEditNgPlus(e.target.checked)}
                          className="h-4 w-4 accent-[var(--accent-nixie)]"
                        />
                        <span className="interactive-label-hover">New Game+ playthrough</span>
                      </label>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="launcher-control h-8 cursor-pointer rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="launcher-control h-8 cursor-pointer rounded-lg bg-[var(--accent-nixie)] px-3 text-xs font-semibold text-[#0E0F12] hover:brightness-110"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-start gap-2.5">
                        {/* Multi-select checkbox (disabled when protected/locked) */}
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={selectedIds.has(profile.id) && !isProtectedOrLocked}
                          disabled={isProtectedOrLocked}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSelected(profile.id);
                          }}
                          title={
                            isProtectedOrLocked
                              ? 'Locked or protected profiles cannot be selected for bulk deletion'
                              : `Select "${profile.name}" for bulk deletion`
                          }
                          aria-label={`Select ${profile.name} for bulk delete`}
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            isProtectedOrLocked
                              ? 'cursor-not-allowed border-[var(--border-hairline)] bg-[var(--bg-chrome)] opacity-35'
                              : selectedIds.has(profile.id)
                                ? 'cursor-pointer border-[var(--accent-missable)] bg-[var(--accent-missable)] text-white'
                                : 'cursor-pointer border-[var(--border-hover)] bg-[var(--bg-chrome)] hover:border-[var(--accent-nixie)]'
                          }`}
                        >
                          {selectedIds.has(profile.id) && !isProtectedOrLocked && (
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          )}
                        </button>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                              {profile.name}
                            </span>
                          {isActive && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--pill-suit-border)] bg-[var(--pill-suit-bg)] px-2 py-0.5 text-[0.6875rem] font-medium text-[var(--pill-suit-text)]">
                              <Check className="h-3 w-3" strokeWidth={2.5} />
                              Active
                            </span>
                          )}
                          {lockState === 'protected' && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] px-2 py-0.5 text-[0.6875rem] font-medium text-[#E59A3C]">
                              <ProfileLockGlyph lockState="protected" className="h-3 w-3" />
                              Protected
                            </span>
                          )}
                          {lockState === 'locked' && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] px-2 py-0.5 text-[0.6875rem] font-medium text-[#E05252]">
                              <ProfileLockGlyph lockState="locked" className="h-3 w-3" />
                              Read-Only
                            </span>
                          )}
                          {profile.difficulty && (
                            <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2 py-0.5 text-[0.6875rem] text-[var(--text-secondary)]">
                              {profile.difficulty}
                            </span>
                          )}
                          {profile.isNewGamePlus && (
                            <span className="rounded-full border border-[var(--pill-dlc-border)] bg-[var(--pill-dlc-bg)] px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-[var(--pill-dlc-text)]">
                              NG+
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-[0.6875rem] text-[var(--text-muted)]">
                          Created {new Date(profile.createdAt).toLocaleDateString()}
                        </p>
                        </div>
                      </div>

                      {/* Singular Canva-style 3-state Lock Toggle Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirmAction?.profileId === profile.id) {
                            setConfirmAction(null);
                          }
                          cycleProfileLock(profile.id);
                        }}
                        title={lockInfo.tooltip}
                        aria-label={`Profile lock state: ${lockInfo.label}. ${lockInfo.tooltip}`}
                        className={`crisp-control flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border ${lockInfo.className}`}
                      >
                        <ProfileLockGlyph lockState={lockState} className="h-4 w-4" />
                      </button>
                    </div>

                    <NixieProgressBar
                      completed={stats.overall.completed}
                      total={stats.overall.total}
                      size="sm"
                      showPercent
                    />

                    {/* Profile Actions */}
                    {isConfirmReset ? (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] px-3 py-2"
                      >
                        <span className="text-xs text-[var(--pill-missable-text)]">
                          Clear all obtained items in this run? (Global achievements stay unlocked.)
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmAction(null);
                            }}
                            className="launcher-control h-7 cursor-pointer rounded-md border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              resetProfile(profile.id);
                              setConfirmAction(null);
                            }}
                            className="launcher-control h-7 cursor-pointer rounded-md bg-[var(--accent-rust)] px-2.5 text-xs font-semibold text-white hover:brightness-110"
                          >
                            Confirm Reset
                          </button>
                        </div>
                      </div>
                    ) : isConfirmDelete ? (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] px-3 py-2"
                      >
                        <span className="text-xs text-[var(--pill-missable-text)]">
                          Permanently delete &ldquo;{profile.name}&rdquo;?
                          {profileList.length <= 1 &&
                            ' You will be prompted to create a fresh profile.'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmAction(null);
                            }}
                            className="launcher-control h-7 cursor-pointer rounded-md border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleConfirmDelete(profile.id);
                            }}
                            className="launcher-control h-7 cursor-pointer rounded-md bg-[var(--accent-missable)] px-2.5 text-xs font-semibold text-white hover:brightness-110"
                          >
                            Confirm Delete
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          disabled={isFullyLocked}
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditing(profile.id);
                          }}
                          title={isFullyLocked ? 'Unlock profile to rename/edit' : 'Rename or edit profile'}
                          className="crisp-control inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-chrome)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Pencil className="h-3 w-3" />
                          Rename
                        </button>
                        <button
                          type="button"
                          disabled={isFullyLocked}
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicateProfile(profile.id);
                          }}
                          title={
                            isFullyLocked
                              ? 'Unlock profile to duplicate'
                              : 'Create an unlocked duplicate of this run'
                          }
                          className="crisp-control inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-chrome)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Copy className="h-3 w-3" />
                          Duplicate
                        </button>
                        <button
                          type="button"
                          disabled={isProtectedOrLocked}
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmAction({ type: 'reset', profileId: profile.id });
                          }}
                          title={
                            isProtectedOrLocked
                              ? 'Unlock profile to reset progress'
                              : 'Reset profile progress'
                          }
                          className="crisp-control inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 text-xs text-[var(--text-secondary)] hover:border-[var(--pill-diary-border)] hover:text-[var(--pill-diary-text)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Reset
                        </button>
                        <button
                          type="button"
                          disabled={isProtectedOrLocked}
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmAction({ type: 'delete', profileId: profile.id });
                          }}
                          title={
                            isProtectedOrLocked
                              ? 'Unlock profile to delete'
                              : 'Delete profile'
                          }
                          className="crisp-control inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 text-xs text-[var(--text-secondary)] hover:border-[var(--pill-missable-border)] hover:text-[var(--pill-missable-text)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Create New Playthrough Form */}
          {showCreateForm && (
            <form
              onSubmit={handleCreate}
              className="space-y-3 rounded-xl border border-[var(--pill-diary-border)] bg-[var(--bg-sidebar)] p-4"
            >
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-nixie)]">
                New Playthrough Profile
              </h3>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs">
                  <span className="font-medium leading-4 text-[var(--text-secondary)]">Name</span>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Run 2 — Full Stealth NG+"
                    required
                    autoFocus
                    className="input-glow-hover h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3 text-xs leading-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                </label>
                <div className="flex flex-col gap-1.5 text-xs">
                  <span className="font-medium leading-4 text-[var(--text-secondary)]">
                    Difficulty
                  </span>
                  <DifficultySelect
                    value={newDifficulty}
                    options={DIFFICULTY_OPTIONS}
                    onChange={setNewDifficulty}
                    ariaLabel="New profile difficulty"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="group inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={newNgPlus}
                    onChange={(e) => setNewNgPlus(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent-nixie)]"
                  />
                  <span className="interactive-label-hover">New Game+ playthrough</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="launcher-control h-8 cursor-pointer rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="launcher-control h-8 cursor-pointer rounded-lg bg-[var(--accent-nixie)] px-3 text-xs font-semibold text-[#0E0F12] hover:brightness-110"
                  >
                    Create Profile
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-6 py-3.5">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setConfirmAction(null);
              setShowCreateForm(true);
            }}
            className="launcher-control inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] px-4 text-xs font-semibold text-[var(--pill-diary-text)] hover:bg-[var(--accent-nixie)] hover:text-[#0E0F12]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
            New Playthrough
          </button>

          <div className="flex items-center gap-2">
            {selectedCount > 0 && (
              <button
                type="button"
                onClick={() => setBulkDeleteOpen(true)}
                className="launcher-control inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] px-3.5 text-xs font-semibold text-[var(--pill-missable-text)] hover:bg-[var(--accent-missable)] hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Selected ({selectedCount})
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="launcher-control min-h-[38px] cursor-pointer rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
            >
              Done
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Delete Confirmation Modal */}
      {bulkDeleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm bulk profile deletion"
          onClick={(e) => {
            e.stopPropagation();
            setBulkDeleteOpen(false);
          }}
          className="launcher-modal-backdrop fixed inset-0 z-[60] flex items-center justify-center p-4"
        >
          <div
            data-flashlight-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="launcher-modal-panel w-full max-w-md space-y-4 p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--pill-missable-border)] bg-[var(--pill-missable-bg)] text-[var(--pill-missable-text)]">
                  <AlertTriangle className="h-4 w-4" strokeWidth={2.25} />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    Delete {selectedCount} {selectedCount === 1 ? 'Profile' : 'Profiles'}?
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    This permanently removes their obtainables and notes.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBulkDeleteOpen(false)}
                aria-label="Cancel bulk delete"
                className="launcher-control flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="max-h-48 space-y-1.5 overflow-y-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-3">
              {validSelectedProfiles.map((p) => {
                const st = computeObtainablesStats(p.obtainedItems);
                return (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[var(--text-primary)]">{p.name}</p>
                      <p className="text-[0.6875rem] text-[var(--text-muted)]">
                        {p.difficulty ?? 'Unspecified'}
                        {p.isNewGamePlus ? ' · NG+' : ''}
                      </p>
                    </div>
                    <span className="nixie-counter shrink-0 text-[0.6875rem] text-[var(--text-secondary)]">
                      {st.overall.completed}/{st.overall.total}
                    </span>
                  </li>
                );
              })}
            </ul>

            {selectedCount >= profileList.length && (
              <p className="text-xs text-[var(--pill-diary-text)]">
                Deleting all profiles will open the New Playthrough Profile onboarding prompt.
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setBulkDeleteOpen(false)}
                className="launcher-control min-h-[36px] cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBulkDelete}
                className="launcher-control min-h-[36px] cursor-pointer rounded-lg bg-[var(--accent-missable)] px-4 text-xs font-semibold text-white hover:brightness-110"
              >
                Delete {selectedCount} {selectedCount === 1 ? 'Profile' : 'Profiles'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Non-dismissible fresh profile onboarding modal shown on first run,
 * after Reset All Aurora Data, or after deleting the final remaining profile.
 */
export function OnboardingProfileModal({ open }: { open: boolean }) {
  const createProfile = useProgressStore((s) => s.createProfile);
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<string>('Ranger Hardcore');
  const [isNgPlus, setIsNgPlus] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    createProfile({
      name: trimmed,
      difficulty,
      isNewGamePlus: isNgPlus,
    });
    setName('');
    setDifficulty('Ranger Hardcore');
    setIsNgPlus(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="New Playthrough Profile"
      className="launcher-modal-backdrop fixed inset-0 z-[55] flex items-center justify-center p-4"
    >
      <div
        data-flashlight-modal="true"
        className="launcher-modal-panel w-full max-w-lg overflow-hidden p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--accent-nixie)]">
            <UserRound className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.1em] text-[var(--accent-nixie)]">
              NEW PLAYTHROUGH PROFILE
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Create your first Spartan playthrough dossier to begin tracking obtainables &amp; maps.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[var(--pill-diary-border)] bg-[var(--bg-sidebar)] p-4"
        >
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-medium leading-4 text-[var(--text-secondary)]">Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Run 1 — Ranger Hardcore"
                required
                autoFocus
                className="input-glow-hover h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-chrome)] px-3 text-xs leading-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
            </label>
            <div className="flex flex-col gap-1.5 text-xs">
              <span className="font-medium leading-4 text-[var(--text-secondary)]">
                Difficulty
              </span>
              <DifficultySelect
                value={difficulty}
                options={DIFFICULTY_OPTIONS}
                onChange={setDifficulty}
                ariaLabel="Initial profile difficulty"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="group inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={isNgPlus}
                onChange={(e) => setIsNgPlus(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-nixie)]"
              />
              <span className="interactive-label-hover">New Game+ playthrough</span>
            </label>

            <button
              type="submit"
              className="launcher-control h-9 cursor-pointer rounded-lg bg-[var(--accent-nixie)] px-4 text-xs font-semibold text-[#0E0F12] hover:brightness-110"
            >
              Create Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
