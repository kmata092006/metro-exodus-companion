import { ACHIEVEMENTS, CHAPTERS, ITEMS } from '../data';
import type { GameSegment } from '../types';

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
