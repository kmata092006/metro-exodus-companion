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

export type AchievementGroup = 'base' | 'ng_plus' | 'two_colonels' | 'sams_story';

export type AchievementLocationGroup =
  | 'general'
  | 'moscow'
  | 'the-volga'
  | 'yamantau'
  | 'the-caspian'
  | 'aurora-summer'
  | 'the-taiga'
  | 'the-dead-city'
  | 'ng-plus'
  | 'the-two-colonels'
  | 'sams-story';

export interface Achievement {
  id: string;
  index?: number;
  maxProgress?: number;
  storefrontIds?: {
    steamApiName?: string;
    epicId?: string;
  };
  segment: GameSegment;
  achievementGroup?: AchievementGroup;
  locationGroup?: AchievementLocationGroup;
  chapterId?: string;
  name: string;
  description: string;
  isMissable?: boolean;
  isHidden?: boolean;
}
