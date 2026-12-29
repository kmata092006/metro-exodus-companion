import type { AchievementLocationGroup, ItemCategory } from './catalog';
import type { PoiCategory } from './map';

export type ProfileLockState = 'unlocked' | 'protected' | 'locked';

export type ClockFormat = '24h' | '12h';

export type ReduceMotionPref = 'full' | 'minimal' | 'none';

export type ProfileSortOrder = 'created' | 'updated' | 'alphabetical' | 'progress';

export type FlashlightMode = 'home' | 'all' | 'off';

export interface PlaythroughProfile {
  id: string;
  name: string;
  difficulty?: string;
  isNewGamePlus?: boolean;
  lockState?: ProfileLockState;
  createdAt: string;
  updatedAt?: string;
  obtainedItems: Record<string, boolean>;
  itemNotes?: Record<string, string>;
}

export interface ExportPrefs {
  exportFolder: string | null;
  rememberExportFolder: boolean;
}

export type ObtainedPinsMode = 'show' | 'dim' | 'hide';

export interface ObtainablesSavedFilters {
  all: {
    groupFilter: 'all' | 'collectibles' | 'gear-mods';
    collectibleTypeFilter: 'all' | ItemCategory;
    gearTypeFilter: 'all' | 'suit_upgrade' | 'base_weapon' | 'weapon_upgrade';
    weaponFilter: string;
    chapterFilter: string;
    statusFilter: 'all' | 'obtained' | 'remaining';
    searchQuery: string;
  };
  collectibles: {
    statusFilter: 'all' | 'obtained' | 'remaining';
    chapterFilter: string;
    typeFilter: 'all' | ItemCategory;
    searchQuery: string;
  };
  gearMods: {
    statusFilter: 'all' | 'obtained' | 'remaining';
    typeFilter: 'all' | 'suit_all' | 'weapon' | 'mod';
    chapterFilter: string;
    searchQuery: string;
  };
}

export interface AchievementsSavedFilters {
  statusFilter: 'all' | 'unlocked' | 'locked';
  locationFilter: 'all' | AchievementLocationGroup;
  hiddenOnly: boolean;
  missableOnly: boolean;
  searchQuery: string;
}

export interface AppSettings {
  preserveOpenedTab: boolean;
  preserveFilters: boolean;
  clockFormat: ClockFormat;
  reduceMotion: ReduceMotionPref;
  defaultMaskHidden: boolean;
  defaultObtainedPinsMode: ObtainedPinsMode;
  profileSortOrder: ProfileSortOrder;
  flashlightMode: FlashlightMode;
  flashlightIncludeModals: boolean;
  lastActiveTab?: 'home' | 'obtainables' | 'map' | 'achievements';
  lastObtainablesSubtab?: 'all' | 'collectibles' | 'gear-mods';
}

export interface UserProgressSave {
  schemaVersion: number;
  updatedAt: string;
  activeProfileId: string;
  profiles: Record<string, PlaythroughProfile>;
  unlockedAchievements: Record<string, boolean>;
  achievementProgress?: Record<string, number>;
  achievementNotes?: Record<string, string>;
  exportPrefs: ExportPrefs;
  appSettings?: AppSettings;
  obtainablesFilters?: ObtainablesSavedFilters;
  achievementsFilters?: AchievementsSavedFilters;
  mapPrefs: {
    activeMapId: string;
    hideCompletedPins: boolean;
    obtainedPinsMode?: ObtainedPinsMode;
    showPois?: boolean;
    visibleItemCategories: ItemCategory[];
    visiblePoiCategories: PoiCategory[];
  };
}
