import type { ItemCategory } from './catalog';
import type { PoiCategory } from './map';

export interface PlaythroughProfile {
  id: string;
  name: string;
  difficulty?: string;
  isNewGamePlus?: boolean;
  createdAt: string;
  obtainedItems: Record<string, boolean>;
}

export interface UserProgressSave {
  schemaVersion: number;
  updatedAt: string;
  activeProfileId: string;
  profiles: Record<string, PlaythroughProfile>;
  unlockedAchievements: Record<string, boolean>;
  mapPrefs: {
    activeMapId: string;
    hideCompletedPins: boolean;
    visibleItemCategories: ItemCategory[];
    visiblePoiCategories: PoiCategory[];
  };
}
