export type GameSegment = 'base' | 'dlc';

export type ItemCategory =
  | 'diary'
  | 'postcard'
  | 'sheet_music'
  | 'side_item'
  | 'weapon_upgrade'
  | 'suit_upgrade';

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
  name: string;
  description: string;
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
