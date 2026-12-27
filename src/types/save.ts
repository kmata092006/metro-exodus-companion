import type { ItemCategory } from './catalog';
import type { PoiCategory } from './map';

export interface PlaythroughProfile {
  id: string;
  name: string;
  difficulty?: string;
  isNewGamePlus?: boolean;
  createdAt: string;
  obtainedItems: Record<string, boolean>;
  itemNotes?: Record<string, string>;
}

export interface ExportPrefs {
  exportFolder: string | null;
  rememberExportFolder: boolean;
}

export type ObtainedPinsMode = 'show' | 'dim' | 'hide';

export interface UserProgressSave {
  schemaVersion: number;
  updatedAt: string;
  activeProfileId: string;
  profiles: Record<string, PlaythroughProfile>;
  unlockedAchievements: Record<string, boolean>;
  exportPrefs: ExportPrefs;
  mapPrefs: {
    activeMapId: string;
    hideCompletedPins: boolean;
    obtainedPinsMode?: ObtainedPinsMode;
    showPois?: boolean;
    visibleItemCategories: ItemCategory[];
    visiblePoiCategories: PoiCategory[];
  };
}
