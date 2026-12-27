import type { ItemCategory } from './catalog';
import type { PoiCategory } from './map';

export type ProfileLockState = 'unlocked' | 'protected' | 'locked';

export type ClockFormat = '24h' | '12h';

export type ReduceMotionPref = 'system' | 'always';

export interface PlaythroughProfile {
  id: string;
  name: string;
  difficulty?: string;
  isNewGamePlus?: boolean;
  lockState?: ProfileLockState;
  createdAt: string;
  obtainedItems: Record<string, boolean>;
  itemNotes?: Record<string, string>;
}

export interface ExportPrefs {
  exportFolder: string | null;
  rememberExportFolder: boolean;
}

export type ObtainedPinsMode = 'show' | 'dim' | 'hide';

export interface AppSettings {
  preserveOpenedTab: boolean;
  clockFormat: ClockFormat;
  reduceMotion: ReduceMotionPref;
  defaultMaskHidden: boolean;
  defaultObtainedPinsMode: ObtainedPinsMode;
  lastActiveTab?: 'home' | 'obtainables' | 'map' | 'achievements';
  lastObtainablesSubtab?: 'all' | 'collectibles' | 'gear-mods';
}

export interface UserProgressSave {
  schemaVersion: number;
  updatedAt: string;
  activeProfileId: string;
  profiles: Record<string, PlaythroughProfile>;
  unlockedAchievements: Record<string, boolean>;
  exportPrefs: ExportPrefs;
  appSettings?: AppSettings;
  mapPrefs: {
    activeMapId: string;
    hideCompletedPins: boolean;
    obtainedPinsMode?: ObtainedPinsMode;
    showPois?: boolean;
    visibleItemCategories: ItemCategory[];
    visiblePoiCategories: PoiCategory[];
  };
}
