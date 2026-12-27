import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ALL_ITEM_CATEGORIES,
  ALL_POI_CATEGORIES,
  CURRENT_SCHEMA_VERSION,
  DEFAULT_EXPORT_PREFS,
} from '../services/backupService';
import { progressJsonStorage, STORAGE_KEY } from '../services/storageService';
import type { ExportPrefs, PlaythroughProfile, UserProgressSave } from '../types';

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

const DEFAULT_PROFILE_ID = 'run-1-ranger-hardcore';

function createInitialSave(): UserProgressSave {
  const now = new Date().toISOString();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: now,
    activeProfileId: DEFAULT_PROFILE_ID,
    profiles: {
      [DEFAULT_PROFILE_ID]: {
        id: DEFAULT_PROFILE_ID,
        name: 'Run 1 — Ranger Hardcore',
        difficulty: 'Ranger Hardcore',
        isNewGamePlus: false,
        createdAt: now,
        obtainedItems: {},
        itemNotes: {},
      },
    },
    unlockedAchievements: {},
    exportPrefs: { ...DEFAULT_EXPORT_PREFS },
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
  // Ephemeral UI navigation & feedback state
  activeTab: ActiveTab;
  obtainablesSubtab: ObtainablesSubtab;
  pendingObtainablesChapter: string | null;
  globalSearchQuery: string;
  mapFocusTarget: MapFocusTarget;
  lastSavedAt: string | null;
  toasts: ToastItem[];

  // Tab 1 & Tab 2 per-profile item toggles & notes
  toggleItem: (itemId: string) => void;
  setItemObtained: (itemId: string, obtained: boolean) => void;
  setItemNote: (itemId: string, note: string) => void;
  resetItemsByIds: (itemIds: string[], scopeLabel: string) => void;

  // Tab 3 global achievement toggles
  toggleAchievement: (achievementId: string) => void;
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

  // Settings / Export preferences
  updateExportPrefs: (patch: Partial<ExportPrefs>) => void;

  // Map preferences & cross-tab navigation
  updateMapPrefs: (patch: Partial<UserProgressSave['mapPrefs']>) => void;
  setActiveTab: (tab: ActiveTab) => void;
  setObtainablesSubtab: (subtab: ObtainablesSubtab) => void;
  openObtainables: (subtab?: ObtainablesSubtab) => void;
  openObtainablesForChapter: (chapterId: string) => void;
  consumePendingObtainablesChapter: () => void;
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

      activeTab: 'home',
      obtainablesSubtab: 'all',
      pendingObtainablesChapter: null,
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
        set({
          updatedAt: now,
          lastSavedAt: now,
          unlockedAchievements: {
            ...state.unlockedAchievements,
            [achievementId]: !state.unlockedAchievements[achievementId],
          },
        });
      },

      resetAllAchievements: () => {
        const state = get();
        const prevUnlocked = { ...state.unlockedAchievements };
        const now = new Date().toISOString();
        set({
          updatedAt: now,
          lastSavedAt: now,
          unlockedAchievements: {},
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
          createdAt: now,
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
              createdAt: now,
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
        const keys = Object.keys(state.profiles);
        if (keys.length <= 1) {
          get().pushToast({
            variant: 'warning',
            message: 'Cannot delete the last remaining playthrough profile.',
          });
          return false;
        }
        const target = state.profiles[profileId];
        if (!target) return false;

        const nextProfiles = { ...state.profiles };
        delete nextProfiles[profileId];
        const nextActiveId =
          state.activeProfileId === profileId ? Object.keys(nextProfiles)[0] : state.activeProfileId;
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

      updateMapPrefs: (patch) => {
        const state = get();
        const now = new Date().toISOString();
        const nextMapPrefs = {
          ...state.mapPrefs,
          ...patch,
        };
        if (patch.obtainedPinsMode !== undefined) {
          nextMapPrefs.hideCompletedPins = patch.obtainedPinsMode === 'hide';
        } else if (patch.hideCompletedPins !== undefined) {
          nextMapPrefs.obtainedPinsMode = patch.hideCompletedPins ? 'hide' : 'dim';
        }
        set({
          updatedAt: now,
          lastSavedAt: now,
          mapPrefs: nextMapPrefs,
        });
      },

      setActiveTab: (tab) => set({ activeTab: tab }),
      setObtainablesSubtab: (subtab) =>
        set({ activeTab: 'obtainables', obtainablesSubtab: subtab }),
      openObtainables: (subtab = 'all') =>
        set({ activeTab: 'obtainables', obtainablesSubtab: subtab }),
      openObtainablesForChapter: (chapterId) =>
        set({
          activeTab: 'obtainables',
          obtainablesSubtab: 'all',
          pendingObtainablesChapter: chapterId,
        }),
      consumePendingObtainablesChapter: () =>
        set({ pendingObtainablesChapter: null }),
      setGlobalSearchQuery: (query) => set({ globalSearchQuery: query }),
      setMapFocusTarget: (target) => set({ mapFocusTarget: target }),

      focusMapPin: (mapId, pinId) => {
        const state = get();
        const now = new Date().toISOString();
        set({
          activeTab: 'map',
          mapFocusTarget: { mapId, pinId },
          updatedAt: now,
          lastSavedAt: now,
          mapPrefs: {
            ...state.mapPrefs,
            activeMapId: mapId,
          },
        });
      },

      jumpToRegionMap: (mapId) => {
        const state = get();
        const now = new Date().toISOString();
        set({
          activeTab: 'map',
          mapFocusTarget: null,
          updatedAt: now,
          lastSavedAt: now,
          mapPrefs: {
            ...state.mapPrefs,
            activeMapId: mapId,
          },
        });
      },

      importProgress: (save) => {
        const now = new Date().toISOString();
        set({
          schemaVersion: CURRENT_SCHEMA_VERSION,
          updatedAt: now,
          lastSavedAt: now,
          activeProfileId: save.activeProfileId,
          profiles: save.profiles,
          unlockedAchievements: save.unlockedAchievements,
          exportPrefs: save.exportPrefs ?? { ...DEFAULT_EXPORT_PREFS },
          mapPrefs: save.mapPrefs,
          mapFocusTarget: null,
        });
        const activeName = save.profiles[save.activeProfileId]?.name ?? 'Imported Profile';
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
          exportPrefs: state.exportPrefs,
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
        exportPrefs: state.exportPrefs,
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
              obtainedItems: profile.obtainedItems ?? {},
              itemNotes: profile.itemNotes ?? {},
            };
          }
        } else {
          Object.assign(nextProfiles, currentState.profiles);
        }

        const existingVisible = persisted.mapPrefs?.visibleItemCategories ?? currentState.mapPrefs.visibleItemCategories;
        const mergedVisible = Array.from(new Set([...existingVisible, 'night_hunter_stash', 'base_weapon'])) as UserProgressSave['mapPrefs']['visibleItemCategories'];

        // Obtained Pins Mode is a per-session view preference: always start every launch on 'dim'
        // (never carry 'show' / 'hide' across restarts, never migrate old saves to 'show').
        const normalizedMode = 'dim' as const;
        const normalizedShowPois = persisted.mapPrefs?.showPois ?? true;

        return {
          ...currentState,
          ...persisted,
          profiles: nextProfiles,
          exportPrefs: {
            ...DEFAULT_EXPORT_PREFS,
            ...(persisted.exportPrefs ?? {}),
          },
          mapPrefs: {
            ...currentState.mapPrefs,
            ...(persisted.mapPrefs ?? {}),
            obtainedPinsMode: normalizedMode,
            hideCompletedPins: false,
            showPois: normalizedShowPois,
            visibleItemCategories: mergedVisible,
          },
        };
      },
    },
  ),
);

export * from './progressStats';
