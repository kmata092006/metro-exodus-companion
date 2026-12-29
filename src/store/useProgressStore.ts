import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ACHIEVEMENTS } from '../data';
import {
  ALL_ITEM_CATEGORIES,
  ALL_POI_CATEGORIES,
  CURRENT_SCHEMA_VERSION,
  DEFAULT_APP_SETTINGS,
  DEFAULT_EXPORT_PREFS,
} from '../services/backupService';
import { progressJsonStorage, STORAGE_KEY } from '../services/storageService';
import type {
  AchievementsSavedFilters,
  AppSettings,
  ExportPrefs,
  ObtainablesSavedFilters,
  PlaythroughProfile,
  ProfileLockState,
  UserProgressSave,
} from '../types';

export type ActiveTab = 'home' | 'obtainables' | 'map' | 'achievements';
export type ObtainablesSubtab = 'all' | 'collectibles' | 'gear-mods';

export type MapFocusTarget = {
  mapId: string;
  pinId: string;
} | null;

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  action?: ToastAction;
}

export interface CreateProfileInput {
  name: string;
  difficulty?: string;
  isNewGamePlus?: boolean;
}

export function createDefaultObtainablesFilters(): ObtainablesSavedFilters {
  return {
    all: {
      groupFilter: 'all',
      collectibleTypeFilter: 'all',
      gearTypeFilter: 'all',
      weaponFilter: 'all',
      chapterFilter: 'all',
      statusFilter: 'all',
      searchQuery: '',
    },
    collectibles: {
      statusFilter: 'all',
      chapterFilter: 'all',
      typeFilter: 'all',
      searchQuery: '',
    },
    gearMods: {
      statusFilter: 'all',
      typeFilter: 'all',
      chapterFilter: 'all',
      searchQuery: '',
    },
  };
}

export function createDefaultAchievementsFilters(): AchievementsSavedFilters {
  return {
    statusFilter: 'all',
    locationFilter: 'all',
    hiddenOnly: false,
    missableOnly: false,
    searchQuery: '',
  };
}

function createInitialSave(): UserProgressSave {
  const now = new Date().toISOString();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: now,
    activeProfileId: '',
    profiles: {},
    unlockedAchievements: {},
    achievementProgress: {},
    achievementNotes: {},
    exportPrefs: { ...DEFAULT_EXPORT_PREFS },
    appSettings: { ...DEFAULT_APP_SETTINGS },
    obtainablesFilters: createDefaultObtainablesFilters(),
    achievementsFilters: createDefaultAchievementsFilters(),
    mapPrefs: {
      activeMapId: 'the-volga',
      hideCompletedPins: false,
      obtainedPinsMode: 'dim',
      showPois: true,
      visibleItemCategories: [...ALL_ITEM_CATEGORIES],
      visiblePoiCategories: [...ALL_POI_CATEGORIES],
    },
  };
}

function getEffectiveLockState(profile: PlaythroughProfile | undefined): ProfileLockState {
  return profile?.lockState ?? 'unlocked';
}

function generateProfileId(name: string, existing: Record<string, PlaythroughProfile>): string {
  const slug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'playthrough';
  let candidate = slug;
  let counter = 2;
  while (candidate in existing) {
    candidate = `${slug}-${counter}`;
    counter++;
  }
  return candidate;
}

const toastTimers = new Map<string, ReturnType<typeof setTimeout>>();

export interface ProgressStoreState extends UserProgressSave {
  appSettings: AppSettings;
  obtainablesFilters: ObtainablesSavedFilters;
  achievementsFilters: AchievementsSavedFilters;
  // Ephemeral UI navigation & feedback state
  activeTab: ActiveTab;
  obtainablesSubtab: ObtainablesSubtab;
  pendingObtainablesChapter: string | null;
  pendingObtainablesSearch: string | null;
  pendingObtainablesFocusItemId: string | null;
  pendingAchievementsSearch: string | null;
  globalSearchQuery: string;
  mapFocusTarget: MapFocusTarget;
  lastSavedAt: string | null;
  toasts: ToastItem[];

  // Tab 1 & Tab 2 per-profile item toggles & notes
  toggleItem: (itemId: string) => void;
  setItemObtained: (itemId: string, obtained: boolean) => void;
  setItemNote: (itemId: string, note: string) => void;
  resetItemsByIds: (itemIds: string[], scopeLabel: string) => void;

  achievementProgress: Record<string, number>;
  achievementLastManualProgress: Record<string, number>;
  achievementNotes: Record<string, string>;

  // Tab 3 global achievement toggles, counters & notes
  toggleAchievement: (achievementId: string) => void;
  setAchievementProgress: (achievementId: string, value: number, maxProgress?: number) => void;
  setAchievementNote: (achievementId: string, note: string) => void;
  resetAllAchievements: () => void;

  // Playthrough profile management
  switchProfile: (profileId: string) => void;
  createProfile: (input: CreateProfileInput) => string;
  renameProfile: (
    profileId: string,
    name: string,
    difficulty?: string,
    isNewGamePlus?: boolean,
  ) => void;
  duplicateProfile: (profileId: string) => string | null;
  resetProfile: (profileId: string) => void;
  deleteProfile: (profileId: string) => boolean;
  deleteProfiles: (profileIds: string[]) => number;
  cycleProfileLock: (profileId: string) => void;

  // Settings / Export preferences / Danger Zone
  updateExportPrefs: (patch: Partial<ExportPrefs>) => void;
  updateAppSettings: (patch: Partial<AppSettings>) => void;
  updateObtainablesFilters: <K extends keyof ObtainablesSavedFilters>(
    scope: K,
    patch: Partial<ObtainablesSavedFilters[K]>,
  ) => void;
  updateAchievementsFilters: (patch: Partial<AchievementsSavedFilters>) => void;
  resetAllData: () => void;

  // Map preferences & cross-tab navigation
  updateMapPrefs: (patch: Partial<UserProgressSave['mapPrefs']>) => void;
  setActiveTab: (tab: ActiveTab) => void;
  setObtainablesSubtab: (subtab: ObtainablesSubtab) => void;
  openObtainables: (subtab?: ObtainablesSubtab) => void;
  openObtainablesForChapter: (chapterId: string) => void;
  consumePendingObtainablesChapter: () => void;
  openObtainablesWithSearch: (query: string, chapterId?: string) => void;
  consumePendingObtainablesSearch: () => void;
  openObtainableItem: (itemId: string, checklistGroup: 'collectibles' | 'gear-mods') => void;
  consumePendingObtainablesFocusItemId: () => void;
  openAchievementsWithSearch: (query: string) => void;
  consumePendingAchievementsSearch: () => void;
  setGlobalSearchQuery: (query: string) => void;
  setMapFocusTarget: (target: MapFocusTarget) => void;
  focusMapPin: (mapId: string, pinId: string) => void;
  jumpToRegionMap: (mapId: string) => void;

  // Backup import/export helpers
  importProgress: (save: UserProgressSave) => void;
  getSerializableSave: () => UserProgressSave;

  // Toast notifications
  pushToast: (toast: Omit<ToastItem, 'id'>) => string;
  dismissToast: (id: string) => void;
}

const initialSave = createInitialSave();

export const useProgressStore = create<ProgressStoreState>()(
  persist(
    (set, get) => ({
      ...initialSave,
      achievementProgress: {},
      achievementLastManualProgress: {},
      achievementNotes: {},
      appSettings: { ...DEFAULT_APP_SETTINGS },
      obtainablesFilters: createDefaultObtainablesFilters(),
      achievementsFilters: createDefaultAchievementsFilters(),

      activeTab: 'home',
      obtainablesSubtab: 'all',
      pendingObtainablesChapter: null,
      pendingObtainablesSearch: null,
      pendingObtainablesFocusItemId: null,
      pendingAchievementsSearch: null,
      globalSearchQuery: '',
      mapFocusTarget: null,
      lastSavedAt: null,
      toasts: [],

      toggleItem: (itemId) => {
        const state = get();
        const active = state.profiles[state.activeProfileId];
        if (!active) return;
        const nextVal = !active.obtainedItems[itemId];
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          profiles: {
            ...state.profiles,
            [state.activeProfileId]: {
              ...active,
              updatedAt: now,
              obtainedItems: {
                ...active.obtainedItems,
                [itemId]: nextVal,
              },
            },
          },
        });
      },

      setItemObtained: (itemId, obtained) => {
        const state = get();
        const active = state.profiles[state.activeProfileId];
        if (!active) return;
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          profiles: {
            ...state.profiles,
            [state.activeProfileId]: {
              ...active,
              updatedAt: now,
              obtainedItems: {
                ...active.obtainedItems,
                [itemId]: obtained,
              },
            },
          },
        });
      },

      setItemNote: (itemId, note) => {
        const state = get();
        const active = state.profiles[state.activeProfileId];
        if (!active) return;
        const nextNotes = { ...(active.itemNotes ?? {}) };
        if (note.trim().length === 0) {
          delete nextNotes[itemId];
        } else {
          nextNotes[itemId] = note;
        }
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          profiles: {
            ...state.profiles,
            [state.activeProfileId]: {
              ...active,
              updatedAt: now,
              itemNotes: nextNotes,
            },
          },
        });
      },

      resetItemsByIds: (itemIds, scopeLabel) => {
        const state = get();
        const profileId = state.activeProfileId;
        const active = state.profiles[profileId];
        if (!active) return;
        if (getEffectiveLockState(active) === 'locked') {
          get().pushToast({
            variant: 'warning',
            message: `"${active.name}" is locked read-only. Unlock it in Profiles to reset items.`,
          });
          return;
        }
        const prevItems = { ...active.obtainedItems };
        const prevNotes = { ...(active.itemNotes ?? {}) };
        const nextItems = { ...active.obtainedItems };
        const nextNotes = { ...(active.itemNotes ?? {}) };
        for (const id of itemIds) {
          delete nextItems[id];
          delete nextNotes[id];
        }
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          profiles: {
            ...state.profiles,
            [profileId]: {
              ...active,
              updatedAt: now,
              obtainedItems: nextItems,
              itemNotes: nextNotes,
            },
          },
        });
        get().pushToast({
          variant: 'warning',
          message: `Reset ${scopeLabel} for "${active.name}"`,
          action: {
            label: 'Undo',
            onClick: () => {
              const current = get();
              const existing = current.profiles[profileId];
              if (!existing) return;
              const undoNow = new Date().toISOString();
              set({
                updatedAt: undoNow,
                lastSavedAt: undoNow,
                profiles: {
                  ...current.profiles,
                  [profileId]: {
                    ...existing,
                    updatedAt: undoNow,
                    obtainedItems: prevItems,
                    itemNotes: prevNotes,
                  },
                },
              });
              get().pushToast({
                variant: 'info',
                message: `Restored ${scopeLabel} for "${existing.name}"`,
              });
            },
          },
        });
      },

      toggleAchievement: (achievementId) => {
        const state = get();
        const now = new Date().toISOString();
        const wasUnlocked = Boolean(state.unlockedAchievements[achievementId]);
        const nextUnlockedVal = !wasUnlocked;
        const ach = ACHIEVEMENTS.find((a) => a.id === achievementId);

        let nextProgress = state.achievementProgress;
        let nextLastManual = state.achievementLastManualProgress;

        if (ach?.maxProgress) {
          const maxP = ach.maxProgress;
          const currentP = state.achievementProgress[achievementId] ?? 0;
          if (nextUnlockedVal) {
            const manualSnapshot =
              currentP < maxP
                ? currentP
                : (state.achievementLastManualProgress[achievementId] ?? 0);
            nextLastManual = {
              ...state.achievementLastManualProgress,
              [achievementId]: manualSnapshot,
            };
            nextProgress = {
              ...state.achievementProgress,
              [achievementId]: maxP,
            };
          } else {
            const restored = state.achievementLastManualProgress[achievementId] ?? 0;
            nextProgress = {
              ...state.achievementProgress,
              [achievementId]: restored,
            };
          }
        }

        set({
          updatedAt: now,
          lastSavedAt: now,
          unlockedAchievements: {
            ...state.unlockedAchievements,
            [achievementId]: nextUnlockedVal,
          },
          achievementProgress: nextProgress,
          achievementLastManualProgress: nextLastManual,
        });
      },

      setAchievementProgress: (achievementId, value, maxProgress) => {
        const state = get();
        const raw = Number.isFinite(value) ? Math.floor(value) : 0;
        const clamped =
          maxProgress !== undefined
            ? Math.max(0, Math.min(maxProgress, raw))
            : Math.max(0, raw);
        const now = new Date().toISOString();

        let nextUnlocked = state.unlockedAchievements;
        let nextLastManual = state.achievementLastManualProgress;

        if (maxProgress !== undefined) {
          if (clamped >= maxProgress) {
            nextUnlocked = { ...state.unlockedAchievements, [achievementId]: true };
          } else {
            nextLastManual = {
              ...state.achievementLastManualProgress,
              [achievementId]: clamped,
            };
            if (state.unlockedAchievements[achievementId]) {
              nextUnlocked = { ...state.unlockedAchievements, [achievementId]: false };
            }
          }
        }

        set({
          updatedAt: now,
          lastSavedAt: now,
          achievementProgress: {
            ...state.achievementProgress,
            [achievementId]: clamped,
          },
          achievementLastManualProgress: nextLastManual,
          unlockedAchievements: nextUnlocked,
        });
      },

      setAchievementNote: (achievementId, note) => {
        const state = get();
        const nextNotes = { ...state.achievementNotes };
        if (note.trim().length === 0) {
          delete nextNotes[achievementId];
        } else {
          nextNotes[achievementId] = note;
        }
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          achievementNotes: nextNotes,
        });
      },

      resetAllAchievements: () => {
        const state = get();
        const prevUnlocked = { ...state.unlockedAchievements };
        const prevProgress = { ...state.achievementProgress };
        const prevLastManual = { ...state.achievementLastManualProgress };
        const prevNotes = { ...state.achievementNotes };
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          unlockedAchievements: {},
          achievementProgress: {},
          achievementLastManualProgress: {},
          achievementNotes: {},
        });
        get().pushToast({
          variant: 'warning',
          message: 'Reset all global achievements.',
          action: {
            label: 'Undo',
            onClick: () => {
              const undoNow = new Date().toISOString();
              set({
                updatedAt: undoNow,
                lastSavedAt: undoNow,
                unlockedAchievements: prevUnlocked,
                achievementProgress: prevProgress,
                achievementLastManualProgress: prevLastManual,
                achievementNotes: prevNotes,
              });
              get().pushToast({
                variant: 'info',
                message: 'Restored global achievements.',
              });
            },
          },
        });
      },

      switchProfile: (profileId) => {
        const state = get();
        const target = state.profiles[profileId];
        if (!target || profileId === state.activeProfileId) return;
        const now = new Date().toISOString();
        set({
          activeProfileId: profileId,
          updatedAt: now,
          lastSavedAt: now,
        });
        get().pushToast({
          variant: 'info',
          message: `Switched to "${target.name}"`,
        });
      },

      createProfile: ({ name, difficulty, isNewGamePlus }) => {
        const state = get();
        const trimmedName = name.trim() || 'New Playthrough';
        const id = generateProfileId(trimmedName, state.profiles);
        const now = new Date().toISOString();
        const profile: PlaythroughProfile = {
          id,
          name: trimmedName,
          difficulty: difficulty?.trim() || undefined,
          isNewGamePlus: Boolean(isNewGamePlus),
          lockState: 'unlocked',
          createdAt: now,
          updatedAt: now,
          obtainedItems: {},
          itemNotes: {},
        };
        set({
          activeProfileId: id,
          updatedAt: now,
          lastSavedAt: now,
          profiles: {
            ...state.profiles,
            [id]: profile,
          },
        });
        get().pushToast({
          variant: 'success',
          message: `Created profile "${trimmedName}"`,
        });
        return id;
      },

      renameProfile: (profileId, name, difficulty, isNewGamePlus) => {
        const state = get();
        const target = state.profiles[profileId];
        if (!target) return;
        if (getEffectiveLockState(target) === 'locked') {
          get().pushToast({
            variant: 'warning',
            message: `"${target.name}" profile is locked. Unlock it to rename or edit.`,
          });
          return;
        }
        const trimmedName = name.trim();
        if (!trimmedName) return;
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          profiles: {
            ...state.profiles,
            [profileId]: {
              ...target,
              name: trimmedName,
              difficulty: difficulty !== undefined ? difficulty.trim() || undefined : target.difficulty,
              isNewGamePlus: isNewGamePlus !== undefined ? isNewGamePlus : target.isNewGamePlus,
              updatedAt: now,
            },
          },
        });
        get().pushToast({
          variant: 'success',
          message: `Updated profile "${trimmedName}"`,
        });
      },

      duplicateProfile: (profileId) => {
        const state = get();
        const source = state.profiles[profileId];
        if (!source) return null;
        if (getEffectiveLockState(source) === 'locked') {
          get().pushToast({
            variant: 'warning',
            message: `"${source.name}" profile is locked. Unlock it to duplicate.`,
          });
          return null;
        }
        const copyName = `${source.name} (Copy)`;
        const id = generateProfileId(copyName, state.profiles);
        const now = new Date().toISOString();
        set({
          activeProfileId: id,
          updatedAt: now,
          lastSavedAt: now,
          profiles: {
            ...state.profiles,
            [id]: {
              ...source,
              id,
              name: copyName,
              lockState: 'unlocked',
              createdAt: now,
              updatedAt: now,
              obtainedItems: { ...source.obtainedItems },
              itemNotes: { ...(source.itemNotes ?? {}) },
            },
          },
        });
        get().pushToast({
          variant: 'success',
          message: `Duplicated as "${copyName}"`,
        });
        return id;
      },

      resetProfile: (profileId) => {
        const state = get();
        const target = state.profiles[profileId];
        if (!target) return;
        if (getEffectiveLockState(target) !== 'unlocked') {
          get().pushToast({
            variant: 'warning',
            message: `"${target.name}" is protected from reset. Unlock it first.`,
          });
          return;
        }
        const previousItems = { ...target.obtainedItems };
        const previousNotes = { ...(target.itemNotes ?? {}) };
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          profiles: {
            ...state.profiles,
            [profileId]: {
              ...target,
              updatedAt: now,
              obtainedItems: {},
              itemNotes: {},
            },
          },
        });
        get().pushToast({
          variant: 'warning',
          message: `Reset item progress for "${target.name}"`,
          action: {
            label: 'Undo',
            onClick: () => {
              const current = get();
              const existing = current.profiles[profileId];
              if (!existing) return;
              const undoNow = new Date().toISOString();
              set({
                updatedAt: undoNow,
                lastSavedAt: undoNow,
                profiles: {
                  ...current.profiles,
                  [profileId]: {
                    ...existing,
                    updatedAt: undoNow,
                    obtainedItems: previousItems,
                    itemNotes: previousNotes,
                  },
                },
              });
              get().pushToast({
                variant: 'info',
                message: `Restored progress for "${existing.name}"`,
              });
            },
          },
        });
      },

      deleteProfile: (profileId) => {
        const state = get();
        const target = state.profiles[profileId];
        if (!target) return false;
        if (getEffectiveLockState(target) !== 'unlocked') {
          get().pushToast({
            variant: 'warning',
            message: `"${target.name}" is protected from deletion. Unlock it first.`,
          });
          return false;
        }

        const nextProfiles = { ...state.profiles };
        delete nextProfiles[profileId];
        const remainingIds = Object.keys(nextProfiles);
        const nextActiveId =
          state.activeProfileId === profileId ? (remainingIds[0] ?? '') : state.activeProfileId;
        const now = new Date().toISOString();

        set({
          profiles: nextProfiles,
          activeProfileId: nextActiveId,
          updatedAt: now,
          lastSavedAt: now,
        });
        get().pushToast({
          variant: 'info',
          message: `Deleted profile "${target.name}"`,
        });
        return true;
      },

      deleteProfiles: (profileIds) => {
        const state = get();
        const nextProfiles = { ...state.profiles };
        const deletedNames: string[] = [];

        for (const id of profileIds) {
          const target = nextProfiles[id];
          if (!target) continue;
          if (getEffectiveLockState(target) !== 'unlocked') continue;
          delete nextProfiles[id];
          deletedNames.push(target.name);
        }

        if (deletedNames.length === 0) {
          get().pushToast({
            variant: 'warning',
            message: 'No unlocked profiles were selected for deletion.',
          });
          return 0;
        }

        const remainingIds = Object.keys(nextProfiles);
        const nextActiveId =
          state.activeProfileId in nextProfiles
            ? state.activeProfileId
            : (remainingIds[0] ?? '');
        const now = new Date().toISOString();

        set({
          profiles: nextProfiles,
          activeProfileId: nextActiveId,
          updatedAt: now,
          lastSavedAt: now,
        });

        get().pushToast({
          variant: 'info',
          message:
            deletedNames.length === 1
              ? `Deleted profile "${deletedNames[0]}"`
              : `Deleted ${deletedNames.length} playthrough profiles.`,
        });
        return deletedNames.length;
      },

      cycleProfileLock: (profileId) => {
        const state = get();
        const target = state.profiles[profileId];
        if (!target) return;
        const current = getEffectiveLockState(target);
        const next: ProfileLockState =
          current === 'unlocked' ? 'protected' : current === 'protected' ? 'locked' : 'unlocked';
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          profiles: {
            ...state.profiles,
            [profileId]: {
              ...target,
              lockState: next,
              updatedAt: now,
            },
          },
        });
        const label =
          next === 'unlocked'
            ? `"${target.name}" unlocked (all profile actions allowed)`
            : next === 'protected'
              ? `"${target.name}" protected (Rename & Duplicate allowed; Reset & Delete blocked)`
              : `"${target.name}" profile locked (Rename, Duplicate, Reset & Delete disabled)`;
        get().pushToast({
          variant: next === 'locked' ? 'warning' : 'info',
          message: label,
        });
      },

      updateExportPrefs: (patch) => {
        const state = get();
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          exportPrefs: {
            ...state.exportPrefs,
            ...patch,
          },
        });
      },

      updateAppSettings: (patch) => {
        const state = get();
        const now = new Date().toISOString();
        const nextSettings: AppSettings = {
          ...state.appSettings,
          ...patch,
        };
        const defaultMode = nextSettings.defaultObtainedPinsMode ?? 'dim';
        let nextMapPrefs =
          patch.defaultObtainedPinsMode !== undefined
            ? {
                ...state.mapPrefs,
                obtainedPinsMode: defaultMode,
                hideCompletedPins: defaultMode === 'hide',
              }
            : state.mapPrefs;
        if (patch.preserveFilters === false) {
          nextMapPrefs = {
            ...nextMapPrefs,
            visibleItemCategories: [...ALL_ITEM_CATEGORIES],
            obtainedPinsMode: defaultMode,
            hideCompletedPins: defaultMode === 'hide',
            showPois: true,
            visiblePoiCategories: [...ALL_POI_CATEGORIES],
          };
        }
        set({
          updatedAt: now,
          lastSavedAt: now,
          appSettings: nextSettings,
          mapPrefs: nextMapPrefs,
          ...(patch.preserveFilters === false
            ? {
                obtainablesFilters: createDefaultObtainablesFilters(),
                achievementsFilters: createDefaultAchievementsFilters(),
              }
            : {}),
        });
      },

      updateObtainablesFilters: (scope, patch) => {
        const state = get();
        if (!state.appSettings.preserveFilters) return;
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          obtainablesFilters: {
            ...state.obtainablesFilters,
            [scope]: {
              ...state.obtainablesFilters[scope],
              ...patch,
            },
          },
        });
      },

      updateAchievementsFilters: (patch) => {
        const state = get();
        if (!state.appSettings.preserveFilters) return;
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          achievementsFilters: {
            ...state.achievementsFilters,
            ...patch,
          },
        });
      },

      resetAllData: () => {
        const fresh = createInitialSave();
        set({
          ...fresh,
          appSettings: { ...DEFAULT_APP_SETTINGS },
          obtainablesFilters: createDefaultObtainablesFilters(),
          achievementsFilters: createDefaultAchievementsFilters(),
          activeTab: 'home',
          obtainablesSubtab: 'all',
          pendingObtainablesChapter: null,
          pendingObtainablesSearch: null,
          pendingObtainablesFocusItemId: null,
          pendingAchievementsSearch: null,
          globalSearchQuery: '',
          mapFocusTarget: null,
          lastSavedAt: fresh.updatedAt,
        });
        get().pushToast({
          variant: 'warning',
          message: 'All Aurora data has been reset. Create a fresh playthrough profile to begin.',
        });
      },

      updateMapPrefs: (patch) => {
        const state = get();
        const now = new Date().toISOString();
        const isSwitchingMap =
          patch.activeMapId !== undefined && patch.activeMapId !== state.mapPrefs.activeMapId;
        const shouldResetOnSwitch = isSwitchingMap && !state.appSettings.preserveFilters;
        const defaultMode = state.appSettings.defaultObtainedPinsMode ?? 'dim';
        const nextMapPrefs = shouldResetOnSwitch
          ? {
              ...state.mapPrefs,
              activeMapId: patch.activeMapId!,
              visibleItemCategories: [...ALL_ITEM_CATEGORIES],
              obtainedPinsMode: defaultMode,
              hideCompletedPins: defaultMode === 'hide',
              showPois: true,
              visiblePoiCategories: [...ALL_POI_CATEGORIES],
            }
          : {
              ...state.mapPrefs,
              ...patch,
            };
        if (!shouldResetOnSwitch) {
          if (patch.obtainedPinsMode !== undefined) {
            nextMapPrefs.hideCompletedPins = patch.obtainedPinsMode === 'hide';
          } else if (patch.hideCompletedPins !== undefined) {
            nextMapPrefs.obtainedPinsMode = patch.hideCompletedPins ? 'hide' : 'dim';
          }
        }
        set({
          updatedAt: now,
          lastSavedAt: now,
          mapPrefs: nextMapPrefs,
        });
      },

      setActiveTab: (tab) =>
        set((state) => ({
          activeTab: tab,
          appSettings: { ...state.appSettings, lastActiveTab: tab },
        })),
      setObtainablesSubtab: (subtab) =>
        set((state) => ({
          activeTab: 'obtainables',
          obtainablesSubtab: subtab,
          appSettings: {
            ...state.appSettings,
            lastActiveTab: 'obtainables',
            lastObtainablesSubtab: subtab,
          },
        })),
      openObtainables: (subtab = 'all') =>
        set((state) => ({
          activeTab: 'obtainables',
          obtainablesSubtab: subtab,
          appSettings: {
            ...state.appSettings,
            lastActiveTab: 'obtainables',
            lastObtainablesSubtab: subtab,
          },
        })),
      openObtainablesForChapter: (chapterId) =>
        set((state) => ({
          activeTab: 'obtainables',
          obtainablesSubtab: 'all',
          pendingObtainablesChapter: chapterId,
          appSettings: {
            ...state.appSettings,
            lastActiveTab: 'obtainables',
            lastObtainablesSubtab: 'all',
          },
        })),
      consumePendingObtainablesChapter: () =>
        set({ pendingObtainablesChapter: null }),
      openObtainablesWithSearch: (query, chapterId) =>
        set((state) => ({
          activeTab: 'obtainables',
          obtainablesSubtab: 'all',
          pendingObtainablesSearch: query,
          pendingObtainablesChapter: chapterId ?? null,
          appSettings: {
            ...state.appSettings,
            lastActiveTab: 'obtainables',
            lastObtainablesSubtab: 'all',
          },
        })),
      consumePendingObtainablesSearch: () =>
        set({ pendingObtainablesSearch: null }),
      openObtainableItem: (itemId, checklistGroup) =>
        set((state) => ({
          activeTab: 'obtainables',
          obtainablesSubtab: checklistGroup,
          pendingObtainablesFocusItemId: itemId,
          appSettings: {
            ...state.appSettings,
            lastActiveTab: 'obtainables',
            lastObtainablesSubtab: checklistGroup,
          },
        })),
      consumePendingObtainablesFocusItemId: () =>
        set({ pendingObtainablesFocusItemId: null }),
      openAchievementsWithSearch: (query) =>
        set((state) => ({
          activeTab: 'achievements',
          pendingAchievementsSearch: query,
          appSettings: {
            ...state.appSettings,
            lastActiveTab: 'achievements',
          },
        })),
      consumePendingAchievementsSearch: () =>
        set({ pendingAchievementsSearch: null }),
      setGlobalSearchQuery: (query) => set({ globalSearchQuery: query }),
      setMapFocusTarget: (target) => set({ mapFocusTarget: target }),

      focusMapPin: (mapId, pinId) => {
        const state = get();
        const now = new Date().toISOString();
        const shouldResetOnSwitch =
          mapId !== state.mapPrefs.activeMapId && !state.appSettings.preserveFilters;
        const defaultMode = state.appSettings.defaultObtainedPinsMode ?? 'dim';
        set({
          activeTab: 'map',
          mapFocusTarget: { mapId, pinId },
          updatedAt: now,
          lastSavedAt: now,
          appSettings: { ...state.appSettings, lastActiveTab: 'map' },
          mapPrefs: shouldResetOnSwitch
            ? {
                ...state.mapPrefs,
                activeMapId: mapId,
                visibleItemCategories: [...ALL_ITEM_CATEGORIES],
                obtainedPinsMode: defaultMode,
                hideCompletedPins: defaultMode === 'hide',
                showPois: true,
                visiblePoiCategories: [...ALL_POI_CATEGORIES],
              }
            : {
                ...state.mapPrefs,
                activeMapId: mapId,
              },
        });
      },

      jumpToRegionMap: (mapId) => {
        const state = get();
        const now = new Date().toISOString();
        const shouldResetOnSwitch =
          mapId !== state.mapPrefs.activeMapId && !state.appSettings.preserveFilters;
        const defaultMode = state.appSettings.defaultObtainedPinsMode ?? 'dim';
        set({
          activeTab: 'map',
          mapFocusTarget: null,
          updatedAt: now,
          lastSavedAt: now,
          appSettings: { ...state.appSettings, lastActiveTab: 'map' },
          mapPrefs: shouldResetOnSwitch
            ? {
                ...state.mapPrefs,
                activeMapId: mapId,
                visibleItemCategories: [...ALL_ITEM_CATEGORIES],
                obtainedPinsMode: defaultMode,
                hideCompletedPins: defaultMode === 'hide',
                showPois: true,
                visiblePoiCategories: [...ALL_POI_CATEGORIES],
              }
            : {
                ...state.mapPrefs,
                activeMapId: mapId,
              },
        });
      },

      importProgress: (save) => {
        const now = new Date().toISOString();
        const nextAppSettings: AppSettings = {
          ...DEFAULT_APP_SETTINGS,
          ...(save.appSettings ?? {}),
        };
        set({
          schemaVersion: CURRENT_SCHEMA_VERSION,
          updatedAt: now,
          lastSavedAt: now,
          activeProfileId: save.activeProfileId,
          profiles: save.profiles,
          unlockedAchievements: save.unlockedAchievements,
          achievementProgress: save.achievementProgress ?? {},
          achievementLastManualProgress: {},
          achievementNotes: save.achievementNotes ?? {},
          exportPrefs: save.exportPrefs ?? { ...DEFAULT_EXPORT_PREFS },
          appSettings: nextAppSettings,
          obtainablesFilters: nextAppSettings.preserveFilters
            ? (save.obtainablesFilters ?? createDefaultObtainablesFilters())
            : createDefaultObtainablesFilters(),
          achievementsFilters: nextAppSettings.preserveFilters
            ? {
                ...createDefaultAchievementsFilters(),
                ...(save.achievementsFilters ?? {}),
              }
            : createDefaultAchievementsFilters(),
          mapPrefs: nextAppSettings.preserveFilters
            ? save.mapPrefs
            : {
                ...save.mapPrefs,
                visibleItemCategories: [...ALL_ITEM_CATEGORIES],
              },
          mapFocusTarget: null,
        });
        const activeName = save.profiles[save.activeProfileId]?.name ?? 'No Profile';
        get().pushToast({
          variant: 'success',
          message: `Backup imported — active profile: "${activeName}"`,
        });
      },

      getSerializableSave: () => {
        const state = get();
        return {
          schemaVersion: state.schemaVersion,
          updatedAt: state.updatedAt,
          activeProfileId: state.activeProfileId,
          profiles: state.profiles,
          unlockedAchievements: state.unlockedAchievements,
          achievementProgress: state.achievementProgress,
          achievementNotes: state.achievementNotes,
          exportPrefs: state.exportPrefs,
          appSettings: state.appSettings,
          obtainablesFilters: state.appSettings.preserveFilters
            ? state.obtainablesFilters
            : undefined,
          achievementsFilters: state.appSettings.preserveFilters
            ? state.achievementsFilters
            : undefined,
          mapPrefs: state.mapPrefs,
        };
      },

      pushToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const duration = toast.action ? 7000 : 4500;
        set((state) => ({
          toasts: [...state.toasts.slice(-3), { ...toast, id }],
        }));
        const timer = setTimeout(() => {
          get().dismissToast(id);
        }, duration);
        toastTimers.set(id, timer);
        return id;
      },

      dismissToast: (id) => {
        const timer = toastTimers.get(id);
        if (timer) {
          clearTimeout(timer);
          toastTimers.delete(id);
        }
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },
    }),
    {
      name: STORAGE_KEY,
      storage: progressJsonStorage,
      partialize: (state): UserProgressSave => ({
        schemaVersion: state.schemaVersion,
        updatedAt: state.updatedAt,
        activeProfileId: state.activeProfileId,
        profiles: state.profiles,
        unlockedAchievements: state.unlockedAchievements,
        achievementProgress: state.achievementProgress,
        achievementNotes: state.achievementNotes,
        exportPrefs: state.exportPrefs,
        appSettings: state.appSettings,
        obtainablesFilters: state.appSettings.preserveFilters
          ? state.obtainablesFilters
          : undefined,
        achievementsFilters: state.appSettings.preserveFilters
          ? state.achievementsFilters
          : undefined,
        mapPrefs: state.mapPrefs,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<UserProgressSave> | undefined;
        if (!persisted) return currentState;

        const nextProfiles: Record<string, PlaythroughProfile> = {};
        if (persisted.profiles && Object.keys(persisted.profiles).length > 0) {
          for (const [id, profile] of Object.entries(persisted.profiles)) {
            nextProfiles[id] = {
              ...profile,
              lockState: profile.lockState ?? 'unlocked',
              updatedAt: profile.updatedAt ?? profile.createdAt,
              obtainedItems: profile.obtainedItems ?? {},
              itemNotes: profile.itemNotes ?? {},
            };
          }
        }

        const rawReduceMotion = persisted.appSettings?.reduceMotion as string | undefined;
        const normalizedReduceMotion: AppSettings['reduceMotion'] =
          rawReduceMotion === 'always' || rawReduceMotion === 'none'
            ? 'none'
            : rawReduceMotion === 'minimal'
              ? 'minimal'
              : 'full';

        const mergedAppSettings: AppSettings = {
          ...DEFAULT_APP_SETTINGS,
          ...(persisted.appSettings ?? {}),
          reduceMotion: normalizedReduceMotion,
          flashlightIncludeModals:
            persisted.appSettings?.flashlightIncludeModals ??
            DEFAULT_APP_SETTINGS.flashlightIncludeModals,
        };

        const existingVisible =
          persisted.mapPrefs?.visibleItemCategories ?? currentState.mapPrefs.visibleItemCategories;
        const mergedVisible = mergedAppSettings.preserveFilters
          ? (Array.from(
              new Set([...existingVisible, 'night_hunter_stash', 'base_weapon']),
            ) as UserProgressSave['mapPrefs']['visibleItemCategories'])
          : [...ALL_ITEM_CATEGORIES];

        const defaultFilters = createDefaultObtainablesFilters();
        const restoredObtainablesFilters: ObtainablesSavedFilters =
          mergedAppSettings.preserveFilters && persisted.obtainablesFilters
            ? {
                all: { ...defaultFilters.all, ...persisted.obtainablesFilters.all },
                collectibles: {
                  ...defaultFilters.collectibles,
                  ...persisted.obtainablesFilters.collectibles,
                },
                gearMods: {
                  ...defaultFilters.gearMods,
                  ...persisted.obtainablesFilters.gearMods,
                },
              }
            : defaultFilters;

        const defaultAchFilters = createDefaultAchievementsFilters();
        const restoredAchievementsFilters: AchievementsSavedFilters =
          mergedAppSettings.preserveFilters && persisted.achievementsFilters
            ? { ...defaultAchFilters, ...persisted.achievementsFilters }
            : defaultAchFilters;

        const defaultMode = mergedAppSettings.defaultObtainedPinsMode ?? 'dim';
        const effectiveObtainedPinsMode = mergedAppSettings.preserveFilters
          ? (persisted.mapPrefs?.obtainedPinsMode ?? defaultMode)
          : defaultMode;
        const normalizedShowPois = mergedAppSettings.preserveFilters
          ? (persisted.mapPrefs?.showPois ?? true)
          : true;
        const restoredPoiCategories = mergedAppSettings.preserveFilters
          ? (persisted.mapPrefs?.visiblePoiCategories ?? [...ALL_POI_CATEGORIES])
          : [...ALL_POI_CATEGORIES];

        const restoredTab: ActiveTab =
          mergedAppSettings.preserveOpenedTab && mergedAppSettings.lastActiveTab
            ? mergedAppSettings.lastActiveTab
            : 'home';
        const restoredSubtab: ObtainablesSubtab =
          mergedAppSettings.preserveOpenedTab && mergedAppSettings.lastObtainablesSubtab
            ? mergedAppSettings.lastObtainablesSubtab
            : 'all';

        const profileIds = Object.keys(nextProfiles);
        const safeActiveId =
          persisted.activeProfileId && persisted.activeProfileId in nextProfiles
            ? persisted.activeProfileId
            : (profileIds[0] ?? '');

        return {
          ...currentState,
          ...persisted,
          activeProfileId: safeActiveId,
          profiles: nextProfiles,
          unlockedAchievements: persisted.unlockedAchievements ?? {},
          achievementProgress: persisted.achievementProgress ?? {},
          achievementNotes: persisted.achievementNotes ?? {},
          appSettings: mergedAppSettings,
          obtainablesFilters: restoredObtainablesFilters,
          achievementsFilters: restoredAchievementsFilters,
          activeTab: restoredTab,
          obtainablesSubtab: restoredSubtab,
          exportPrefs: {
            ...DEFAULT_EXPORT_PREFS,
            ...(persisted.exportPrefs ?? {}),
          },
          mapPrefs: {
            ...currentState.mapPrefs,
            ...(persisted.mapPrefs ?? {}),
            obtainedPinsMode: effectiveObtainedPinsMode,
            hideCompletedPins: effectiveObtainedPinsMode === 'hide',
            showPois: normalizedShowPois,
            visibleItemCategories: mergedVisible,
            visiblePoiCategories: restoredPoiCategories,
          },
        };
      },
    },
  ),
);

export * from './progressStats';
