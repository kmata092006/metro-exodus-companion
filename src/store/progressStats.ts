import { ACHIEVEMENTS, CHAPTERS, ITEMS } from '../data';
import type {
  ChecklistGroup,
  GameSegment,
  ItemCategory,
  ObtainableItem,
  RegionMapData,
} from '../types';

export interface CompletionStat {
  completed: number;
  total: number;
  percent: number;
}

export interface ObtainablesStats {
  overall: CompletionStat;
  base: CompletionStat;
  dlc: CompletionStat;
  byChapter: Record<string, CompletionStat>;
}

export interface ObtainablesGroupStats {
  collectibles: CompletionStat;
  gearMods: CompletionStat;
}

export interface CollectiblesBreakdown {
  overall: CompletionStat;
  diaries: CompletionStat;
  postcards: CompletionStat;
  sheetMusic: CompletionStat;
  stashesCrew: CompletionStat;
}

export interface GearModsBreakdown {
  overall: CompletionStat;
  mainSuit: CompletionStat;
  baseWeapons: CompletionStat;
  weaponMods: CompletionStat;
  dlcSuit: CompletionStat;
}

export interface AchievementsStats {
  overall: CompletionStat;
  base: CompletionStat;
  dlc: CompletionStat;
}

const CHAPTER_SEGMENT_MAP: Record<string, GameSegment> = Object.fromEntries(
  CHAPTERS.map((chapter) => [chapter.id, chapter.segment]),
);

export const COLLECTIBLE_CATEGORIES = new Set<string>([
  'diary',
  'postcard',
  'sheet_music',
  'night_hunter_stash',
  'side_item',
]);

export const GEAR_MOD_CATEGORIES = new Set<string>([
  'suit_upgrade',
  'base_weapon',
  'weapon_upgrade',
]);

export function computePercent(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((completed / total) * 100));
}

function makeStat(completed: number, total: number): CompletionStat {
  return {
    completed,
    total,
    percent: computePercent(completed, total),
  };
}

export function computeObtainablesStats(
  obtainedItems: Record<string, boolean>,
): ObtainablesStats {
  let overallCompleted = 0;
  let overallTotal = 0;
  let baseCompleted = 0;
  let baseTotal = 0;
  let dlcCompleted = 0;
  let dlcTotal = 0;

  const chapterTotals: Record<string, number> = {};
  const chapterCompleted: Record<string, number> = {};

  for (const chapter of CHAPTERS) {
    chapterTotals[chapter.id] = 0;
    chapterCompleted[chapter.id] = 0;
  }

  for (const item of ITEMS) {
    const obtained = Boolean(obtainedItems[item.id]);
    const segment = CHAPTER_SEGMENT_MAP[item.chapterId] ?? 'base';

    overallTotal++;
    if (obtained) overallCompleted++;

    if (segment === 'dlc') {
      dlcTotal++;
      if (obtained) dlcCompleted++;
    } else {
      baseTotal++;
      if (obtained) baseCompleted++;
    }

    chapterTotals[item.chapterId] = (chapterTotals[item.chapterId] ?? 0) + 1;
    if (obtained) {
      chapterCompleted[item.chapterId] = (chapterCompleted[item.chapterId] ?? 0) + 1;
    }
  }

  const byChapter: Record<string, CompletionStat> = {};
  for (const chapter of CHAPTERS) {
    byChapter[chapter.id] = makeStat(
      chapterCompleted[chapter.id] ?? 0,
      chapterTotals[chapter.id] ?? 0,
    );
  }

  return {
    overall: makeStat(overallCompleted, overallTotal),
    base: makeStat(baseCompleted, baseTotal),
    dlc: makeStat(dlcCompleted, dlcTotal),
    byChapter,
  };
}

export function computeObtainablesGroupCounts(
  obtainedItems: Record<string, boolean>,
): ObtainablesGroupStats {
  let collectiblesCompleted = 0;
  let collectiblesTotal = 0;
  let gearCompleted = 0;
  let gearTotal = 0;

  for (const item of ITEMS) {
    const obtained = Boolean(obtainedItems[item.id]);
    if (item.checklistGroup === 'collectibles') {
      collectiblesTotal++;
      if (obtained) collectiblesCompleted++;
    } else {
      gearTotal++;
      if (obtained) gearCompleted++;
    }
  }

  return {
    collectibles: makeStat(collectiblesCompleted, collectiblesTotal),
    gearMods: makeStat(gearCompleted, gearTotal),
  };
}

export function computeCollectiblesBreakdown(
  obtainedItems: Record<string, boolean>,
): CollectiblesBreakdown {
  let overallDone = 0;
  let overallTotal = 0;
  let diariesDone = 0;
  let diariesTotal = 0;
  let postcardsDone = 0;
  let postcardsTotal = 0;
  let sheetDone = 0;
  let sheetTotal = 0;
  let stashCrewDone = 0;
  let stashCrewTotal = 0;

  for (const item of ITEMS) {
    if (item.checklistGroup !== 'collectibles') continue;
    const obtained = Boolean(obtainedItems[item.id]);
    overallTotal++;
    if (obtained) overallDone++;

    switch (item.category) {
      case 'diary':
        diariesTotal++;
        if (obtained) diariesDone++;
        break;
      case 'postcard':
        postcardsTotal++;
        if (obtained) postcardsDone++;
        break;
      case 'sheet_music':
        sheetTotal++;
        if (obtained) sheetDone++;
        break;
      case 'night_hunter_stash':
      case 'side_item':
        stashCrewTotal++;
        if (obtained) stashCrewDone++;
        break;
    }
  }

  return {
    overall: makeStat(overallDone, overallTotal),
    diaries: makeStat(diariesDone, diariesTotal),
    postcards: makeStat(postcardsDone, postcardsTotal),
    sheetMusic: makeStat(sheetDone, sheetTotal),
    stashesCrew: makeStat(stashCrewDone, stashCrewTotal),
  };
}

export function computeGearModsBreakdown(
  obtainedItems: Record<string, boolean>,
): GearModsBreakdown {
  let overallDone = 0;
  let overallTotal = 0;
  let mainSuitDone = 0;
  let mainSuitTotal = 0;
  let baseWeaponsDone = 0;
  let baseWeaponsTotal = 0;
  let weaponModsDone = 0;
  let weaponModsTotal = 0;
  let dlcSuitDone = 0;
  let dlcSuitTotal = 0;

  for (const item of ITEMS) {
    if (item.checklistGroup !== 'gear-mods') continue;
    const obtained = Boolean(obtainedItems[item.id]);
    overallTotal++;
    if (obtained) overallDone++;

    if (item.category === 'suit_upgrade') {
      if (item.chapterId === 'sams-story') {
        dlcSuitTotal++;
        if (obtained) dlcSuitDone++;
      } else {
        mainSuitTotal++;
        if (obtained) mainSuitDone++;
      }
    } else if (item.category === 'base_weapon') {
      baseWeaponsTotal++;
      if (obtained) baseWeaponsDone++;
    } else if (item.category === 'weapon_upgrade') {
      weaponModsTotal++;
      if (obtained) weaponModsDone++;
    }
  }

  return {
    overall: makeStat(overallDone, overallTotal),
    mainSuit: makeStat(mainSuitDone, mainSuitTotal),
    baseWeapons: makeStat(baseWeaponsDone, baseWeaponsTotal),
    weaponMods: makeStat(weaponModsDone, weaponModsTotal),
    dlcSuit: makeStat(dlcSuitDone, dlcSuitTotal),
  };
}

export function computeAchievementsStats(
  unlockedAchievements: Record<string, boolean>,
): AchievementsStats {
  let overallCompleted = 0;
  let overallTotal = 0;
  let baseCompleted = 0;
  let baseTotal = 0;
  let dlcCompleted = 0;
  let dlcTotal = 0;

  for (const achievement of ACHIEVEMENTS) {
    const unlocked = Boolean(unlockedAchievements[achievement.id]);

    overallTotal++;
    if (unlocked) overallCompleted++;

    if (achievement.segment === 'dlc') {
      dlcTotal++;
      if (unlocked) dlcCompleted++;
    } else {
      baseTotal++;
      if (unlocked) baseCompleted++;
    }
  }

  return {
    overall: makeStat(overallCompleted, overallTotal),
    base: makeStat(baseCompleted, baseTotal),
    dlc: makeStat(dlcCompleted, dlcTotal),
  };
}

export interface AchievementsBreakdown {
  overall: CompletionStat;
  baseCampaign: CompletionStat;
  ngPlus: CompletionStat;
  twoColonels: CompletionStat;
  samsStory: CompletionStat;
  hidden: CompletionStat;
  missable: CompletionStat;
}

export function computeAchievementsBreakdown(
  unlockedAchievements: Record<string, boolean>,
): AchievementsBreakdown {
  let overallDone = 0;
  let baseDone = 0;
  let baseTotal = 0;
  let ngDone = 0;
  let ngTotal = 0;
  let ttcDone = 0;
  let ttcTotal = 0;
  let ssDone = 0;
  let ssTotal = 0;
  let hiddenDone = 0;
  let hiddenTotal = 0;
  let missableDone = 0;
  let missableTotal = 0;

  for (const a of ACHIEVEMENTS) {
    const unlocked = Boolean(unlockedAchievements[a.id]);
    if (unlocked) overallDone++;

    const group =
      a.achievementGroup ??
      (a.chapterId === 'the-two-colonels'
        ? 'two_colonels'
        : a.chapterId === 'sams-story'
          ? 'sams_story'
          : 'base');

    switch (group) {
      case 'base':
        baseTotal++;
        if (unlocked) baseDone++;
        break;
      case 'ng_plus':
        ngTotal++;
        if (unlocked) ngDone++;
        break;
      case 'two_colonels':
        ttcTotal++;
        if (unlocked) ttcDone++;
        break;
      case 'sams_story':
        ssTotal++;
        if (unlocked) ssDone++;
        break;
    }

    if (a.isHidden) {
      hiddenTotal++;
      if (unlocked) hiddenDone++;
    }
    if (a.isMissable) {
      missableTotal++;
      if (unlocked) missableDone++;
    }
  }

  return {
    overall: makeStat(overallDone, ACHIEVEMENTS.length),
    baseCampaign: makeStat(baseDone, baseTotal),
    ngPlus: makeStat(ngDone, ngTotal),
    twoColonels: makeStat(ttcDone, ttcTotal),
    samsStory: makeStat(ssDone, ssTotal),
    hidden: makeStat(hiddenDone, hiddenTotal),
    missable: makeStat(missableDone, missableTotal),
  };
}

export interface CategoryBreakdownEntry {
  category: ItemCategory;
  label: string;
  checklistGroup: ChecklistGroup;
  completed: number;
  total: number;
  remaining: number;
  percent: number;
  strokeColor: string;
  textColor: string;
  bgToken: string;
  borderToken: string;
}

const CATEGORY_META: Array<{
  category: ItemCategory;
  label: string;
  checklistGroup: ChecklistGroup;
  strokeColor: string;
  textColor: string;
  bgToken: string;
  borderToken: string;
}> = [
  {
    category: 'diary',
    label: 'Diaries',
    checklistGroup: 'collectibles',
    strokeColor: '#e59a3c',
    textColor: 'var(--pill-diary-text)',
    bgToken: 'var(--pill-diary-bg)',
    borderToken: 'var(--pill-diary-border)',
  },
  {
    category: 'postcard',
    label: 'Postcards',
    checklistGroup: 'collectibles',
    strokeColor: '#2dbec8',
    textColor: 'var(--pill-postcard-text)',
    bgToken: 'var(--pill-postcard-bg)',
    borderToken: 'var(--pill-postcard-border)',
  },
  {
    category: 'sheet_music',
    label: 'Sheet Music',
    checklistGroup: 'collectibles',
    strokeColor: '#a78bfa',
    textColor: 'var(--pill-sheet-text)',
    bgToken: 'var(--pill-sheet-bg)',
    borderToken: 'var(--pill-sheet-border)',
  },
  {
    category: 'night_hunter_stash',
    label: 'Night Hunter Stashes',
    checklistGroup: 'collectibles',
    strokeColor: '#f97316',
    textColor: 'var(--pill-stash-text)',
    bgToken: 'var(--pill-stash-bg)',
    borderToken: 'var(--pill-stash-border)',
  },
  {
    category: 'side_item',
    label: 'Crew Items',
    checklistGroup: 'collectibles',
    strokeColor: '#eac54f',
    textColor: 'var(--pill-side-text)',
    bgToken: 'var(--pill-side-bg)',
    borderToken: 'var(--pill-side-border)',
  },
  {
    category: 'suit_upgrade',
    label: 'Suit Upgrades',
    checklistGroup: 'gear-mods',
    strokeColor: '#4e9f58',
    textColor: 'var(--pill-suit-text)',
    bgToken: 'var(--pill-suit-bg)',
    borderToken: 'var(--pill-suit-border)',
  },
  {
    category: 'base_weapon',
    label: 'Base Weapons',
    checklistGroup: 'gear-mods',
    strokeColor: '#38bdf8',
    textColor: 'var(--pill-base-weapon-text)',
    bgToken: 'var(--pill-base-weapon-bg)',
    borderToken: 'var(--pill-base-weapon-border)',
  },
  {
    category: 'weapon_upgrade',
    label: 'Weapon Mods',
    checklistGroup: 'gear-mods',
    strokeColor: '#6096d2',
    textColor: 'var(--pill-weapon-text)',
    bgToken: 'var(--pill-weapon-bg)',
    borderToken: 'var(--pill-weapon-border)',
  },
];

export function computeCategoryBreakdown(
  obtainedItems: Record<string, boolean>,
): CategoryBreakdownEntry[] {
  const counts: Record<string, { completed: number; total: number }> = {};

  for (const item of ITEMS) {
    const entry = counts[item.category] ?? { completed: 0, total: 0 };
    entry.total++;
    if (obtainedItems[item.id]) entry.completed++;
    counts[item.category] = entry;
  }

  return CATEGORY_META.map((meta) => {
    const bucket = counts[meta.category] ?? { completed: 0, total: 0 };
    const remaining = Math.max(0, bucket.total - bucket.completed);
    return {
      ...meta,
      completed: bucket.completed,
      total: bucket.total,
      remaining,
      percent: computePercent(bucket.completed, bucket.total),
    };
  });
}

export interface ChapterAnalyticsEntry {
  id: string;
  name: string;
  segment: GameSegment;
  hasMap: boolean;
  mapId?: string;
  completed: number;
  total: number;
  remaining: number;
  percent: number;
}

export function computeChapterAnalytics(
  obtainedItems: Record<string, boolean>,
): ChapterAnalyticsEntry[] {
  const counts: Record<string, { completed: number; total: number }> = {};

  for (const item of ITEMS) {
    const entry = counts[item.chapterId] ?? { completed: 0, total: 0 };
    entry.total++;
    if (obtainedItems[item.id]) entry.completed++;
    counts[item.chapterId] = entry;
  }

  return CHAPTERS.map((chapter) => {
    const bucket = counts[chapter.id] ?? { completed: 0, total: 0 };
    return {
      id: chapter.id,
      name: chapter.name,
      segment: chapter.segment,
      hasMap: chapter.hasMap,
      mapId: chapter.mapId,
      completed: bucket.completed,
      total: bucket.total,
      remaining: Math.max(0, bucket.total - bucket.completed),
      percent: computePercent(bucket.completed, bucket.total),
    };
  }).filter((entry) => entry.total > 0);
}

export interface MissablesStats {
  completed: number;
  total: number;
  remaining: number;
  percent: number;
  remainingItems: Array<{
    item: ObtainableItem;
    chapterName: string;
  }>;
}

const CHAPTER_NAME_MAP: Record<string, string> = Object.fromEntries(
  CHAPTERS.map((chapter) => [chapter.id, chapter.name]),
);

export function computeMissablesStats(
  obtainedItems: Record<string, boolean>,
): MissablesStats {
  let completed = 0;
  let total = 0;
  const remainingItems: Array<{ item: ObtainableItem; chapterName: string }> = [];

  for (const item of ITEMS) {
    if (item.tag !== 'Missable' && !item.missableNote) continue;
    total++;
    if (obtainedItems[item.id]) {
      completed++;
    } else {
      remainingItems.push({
        item,
        chapterName: CHAPTER_NAME_MAP[item.chapterId] ?? item.chapterId,
      });
    }
  }

  return {
    completed,
    total,
    remaining: Math.max(0, total - completed),
    percent: computePercent(completed, total),
    remainingItems,
  };
}

export function computeMapRegionStats(
  map: RegionMapData,
  obtainedItems: Record<string, boolean>,
): CompletionStat {
  const uniqueIds = new Set<string>();
  for (const pin of map.pins) {
    for (const itemId of pin.itemIds) {
      uniqueIds.add(itemId);
    }
  }
  let completed = 0;
  for (const itemId of uniqueIds) {
    if (obtainedItems[itemId]) completed++;
  }
  return makeStat(completed, uniqueIds.size);
}
