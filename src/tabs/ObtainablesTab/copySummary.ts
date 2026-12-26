import { CHAPTERS, ITEMS } from '../../data';
import type { ItemCategory } from '../../types';

const CATEGORY_LABEL: Record<ItemCategory, string> = {
  diary: 'Diary',
  postcard: 'Postcard',
  sheet_music: 'Sheet Music',
  night_hunter_stash: 'Night Hunter Stash',
  side_item: 'Crew Item',
  base_weapon: 'Base Weapon',
  weapon_upgrade: 'Weapon Mod',
  suit_upgrade: 'Suit Upgrade',
};

export function buildScopedSummary(
  group: 'all' | 'collectibles' | 'gear-mods',
  title: string,
  profileName: string,
  obtainedItems: Record<string, boolean>,
  itemNotes: Record<string, string>,
): string {
  const groupItems =
    group === 'all' ? ITEMS : ITEMS.filter((i) => i.checklistGroup === group);
  const doneCount = groupItems.filter((i) => Boolean(obtainedItems[i.id])).length;
  const lines = [`Metro Exodus — ${title} (${profileName}: ${doneCount}/${groupItems.length})`];

  for (const chapter of CHAPTERS) {
    const chItems = groupItems.filter((i) => i.chapterId === chapter.id);
    if (chItems.length === 0) continue;
    const chDone = chItems.filter((i) => Boolean(obtainedItems[i.id])).length;
    lines.push(`\n[${chapter.name}] (${chDone}/${chItems.length})`);
    for (const item of chItems) {
      const mark = obtainedItems[item.id] ? '[x]' : '[ ]';
      const label = item.slot ?? CATEGORY_LABEL[item.category];
      const note = itemNotes[item.id]?.trim() ? ` — Note: ${itemNotes[item.id].trim()}` : '';
      lines.push(`${mark} #${item.checklistIndex} [${label}] ${item.name}${note}`);
    }
  }

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
