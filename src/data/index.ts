import type { Achievement, Chapter, ObtainableItem, RegionMapData } from '../types';
import chaptersJson from './chapters.json';
import itemsJson from './items.json';
import achievementsJson from './achievements.json';
import volgaJson from './maps/volga.json';
import yamantauJson from './maps/yamantau.json';
import caspianJson from './maps/caspian.json';
import taigaJson from './maps/taiga.json';
import deadCityJson from './maps/dead-city.json';
import vladivostokJson from './maps/vladivostok.json';

export const CHAPTERS = chaptersJson as Chapter[];
export const ITEMS = itemsJson as ObtainableItem[];
export const ACHIEVEMENTS = achievementsJson as Achievement[];

export const REGION_MAPS: Record<string, RegionMapData> = {
  'the-volga': volgaJson as unknown as RegionMapData,
  yamantau: yamantauJson as unknown as RegionMapData,
  'the-caspian': caspianJson as unknown as RegionMapData,
  'the-taiga': taigaJson as unknown as RegionMapData,
  'the-dead-city': deadCityJson as unknown as RegionMapData,
  vladivostok: vladivostokJson as unknown as RegionMapData,
};
