import type { GameSegment, ItemCategory } from './catalog';

export type PoiCategory =
  | 'safehouse'
  | 'craft_bench'
  | 'rowboat'
  | 'motorboat'
  | 'bandit_camp'
  | 'mutant_nest'
  | 'wolf_den'
  | 'bonfire';

export interface MapPin {
  id: string;
  x: number;
  y: number;
  category: ItemCategory;
  title: string;
  description?: string;
  itemIds: string[];
  screenshotPath?: string;
}

export interface MapPoi {
  id: string;
  x: number;
  y: number;
  category: PoiCategory;
  title: string;
  description?: string;
}

export interface RegionMapData {
  id: string;
  chapterId: string;
  name: string;
  segment: GameSegment;
  bounds: [number, number];
  imagePath: string;
  pins: MapPin[];
  pois: MapPoi[];
}
