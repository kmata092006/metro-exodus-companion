export type GameSegment = 'base' | 'dlc';

export type ItemCategory =
  | 'diary'
  | 'postcard'
  | 'sheet_music'
  | 'night_hunter_stash'
  | 'side_item'
  | 'base_weapon'
  | 'weapon_upgrade'
  | 'suit_upgrade';

export type ChecklistGroup = 'collectibles' | 'gear-mods';

export interface Chapter {
  id: string;
  name: string;
  segment: GameSegment;
  order: number;
  hasMap: boolean;
  mapId?: string;
}

export interface ObtainableItem {
  id: string;
  chapterId: string;
  category: ItemCategory;
  checklistGroup: ChecklistGroup;
  checklistIndex: number;
  name: string;
  description: string;
  slot?: string;
  tag?: string;
  weapon?: string;
  missableNote?: string;
  pinId?: string;
  screenshotPath?: string;
}

export interface Achievement {
  id: string;
  storefrontIds?: {
    steamApiName?: string;
    epicId?: string;
  };
  segment: GameSegment;
  chapterId?: string;
  name: string;
  description: string;
  isMissable?: boolean;
}
