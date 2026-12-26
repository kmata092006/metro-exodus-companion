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

export interface AchievementsStats {
  overall: CompletionStat;
  base: CompletionStat;
  dlc: CompletionStat;
}

const CHAPTER_SEGMENT_MAP: Record<string, GameSegment> = Object.fromEntries(
  CHAPTERS.map((chapter) => [chapter.id, chapter.segment]),
);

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

export interface ObtainablesGroupStats {
  collectibles: CompletionStat;
  gearMods: CompletionStat;
}

const COLLECTIBLE_CATEGORIES = new Set<string>([
  'diary',
  'postcard',
  'sheet_music',
  'side_item',
]);

const GEAR_MOD_CATEGORIES = new Set<string>(['suit_upgrade', 'weapon_upgrade']);

export function computeObtainablesGroupCounts(
  obtainedItems: Record<string, boolean>,
): ObtainablesGroupStats {
  let collectiblesCompleted = 0;
  let collectiblesTotal = 0;
  let gearCompleted = 0;
  let gearTotal = 0;

  for (const item of ITEMS) {
    const obtained = Boolean(obtainedItems[item.id]);
    if (COLLECTIBLE_CATEGORIES.has(item.category)) {
      collectiblesTotal++;
      if (obtained) collectiblesCompleted++;
    } else if (GEAR_MOD_CATEGORIES.has(item.category)) {
      gearTotal++;
      if (obtained) gearCompleted++;
    }
  }

  return {
    collectibles: makeStat(collectiblesCompleted, collectiblesTotal),
    gearMods: makeStat(gearCompleted, gearTotal),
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
