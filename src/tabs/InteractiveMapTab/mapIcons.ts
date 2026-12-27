import L from 'leaflet';
import type { ItemCategory, MapPin, PoiCategory } from '../../types';

export interface CategoryMeta {
  label: string;
  color: string;
  iconPath: string;
}

export const ITEM_CATEGORY_META: Record<ItemCategory, CategoryMeta> = {
  diary: {
    label: 'Diaries',
    color: '#e59a3c',
    iconPath: '/assets/icons/diary.png',
  },
  postcard: {
    label: 'Postcards',
    color: '#2dbec8',
    iconPath: '/assets/icons/postcard.png',
  },
  sheet_music: {
    label: 'Sheet Music',
    color: '#a78bfa',
    iconPath: '/assets/icons/sheet-music.png',
  },
  night_hunter_stash: {
    label: 'Night Hunter Stashes',
    color: '#f97316',
    iconPath: '/assets/icons/objective.png',
  },
  side_item: {
    label: 'Crew Items',
    color: '#eac54f',
    iconPath: '/assets/icons/objective.png',
  },
  suit_upgrade: {
    label: 'Suit Upgrades',
    color: '#4e9f58',
    iconPath: '/assets/icons/suit-upgrade.png',
  },
  base_weapon: {
    label: 'Base Weapons',
    color: '#38bdf8',
    iconPath: '/assets/icons/weapon-upgrade.png',
  },
  weapon_upgrade: {
    label: 'Weapon Mods',
    color: '#6096d2',
    iconPath: '/assets/icons/weapon-upgrade.png',
  },
};

export const POI_CATEGORY_META: Record<PoiCategory, CategoryMeta> = {
  safehouse: {
    label: 'Safehouse',
    color: '#86cf8e',
    iconPath: '/assets/icons/safehouse.png',
  },
  craft_bench: {
    label: 'Craft Bench',
    color: '#94c0ef',
    iconPath: '/assets/icons/craft-bench.png',
  },
  rowboat: {
    label: 'Rowboat',
    color: '#72dde5',
    iconPath: '/assets/icons/rowboat.png',
  },
  motorboat: {
    label: 'Motorboat',
    color: '#72dde5',
    iconPath: '/assets/icons/motorboat.png',
  },
  bandit_camp: {
    label: 'Bandit Camp',
    color: '#f28e8e',
    iconPath: '/assets/icons/bandit-camp.png',
  },
  mutant_nest: {
    label: 'Mutant Nest',
    color: '#f28e8e',
    iconPath: '/assets/icons/mutant-nest.png',
  },
  wolf_den: {
    label: 'Wolf Den',
    color: '#fdba74',
    iconPath: '/assets/icons/wolf-den.png',
  },
  bonfire: {
    label: 'Bonfire',
    color: '#f3bd75',
    iconPath: '/assets/icons/bonfire.png',
  },
};

export function getObtainableIconPath(pin: MapPin): string {
  const lower = pin.title.toLowerCase();
  switch (pin.category) {
    case 'diary':
      return '/assets/icons/diary.png';
    case 'postcard':
      return '/assets/icons/postcard.png';
    case 'sheet_music':
      return '/assets/icons/sheet-music.png';
    case 'night_hunter_stash':
      return '/assets/icons/objective.png';
    case 'side_item':
      if (lower.includes('guitar')) return '/assets/icons/guitar.png';
      if (lower.includes('teddy')) return '/assets/icons/nastyas-teddy.png';
      return '/assets/icons/objective.png';
    case 'suit_upgrade':
      if (lower.includes('night vision')) return '/assets/icons/night-vision-goggles.png';
      return '/assets/icons/suit-upgrade.png';
    case 'base_weapon':
    case 'weapon_upgrade':
      return '/assets/icons/weapon-upgrade.png';
  }
}

export function getPoiIconPath(category: PoiCategory): string {
  return POI_CATEGORY_META[category].iconPath;
}

const obtainableIconCache = new Map<string, L.DivIcon>();
const poiIconCache = new Map<string, L.DivIcon>();

export function getObtainableDivIcon(options: {
  iconPath: string;
  color: string;
  state: 'unobtained' | 'partial' | 'complete';
  badgeText?: string;
  dimmed: boolean;
  pulsing: boolean;
}): L.DivIcon {
  const { iconPath, color, state, badgeText, dimmed, pulsing } = options;
  const key = `${iconPath}|${color}|${state}|${badgeText ?? ''}|${dimmed ? 1 : 0}|${pulsing ? 1 : 0}`;
  const cached = obtainableIconCache.get(key);
  if (cached) return cached;

  const borderStyle = state === 'complete' ? '#4e9f58' : color;
  const markerClasses = [
    'aurora-pin-marker',
    state === 'complete' ? 'aurora-pin-marker--complete' : '',
    dimmed ? 'aurora-pin-marker--dim' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const radarHtml = pulsing ? '<span class="aurora-pin-radar" aria-hidden="true"></span>' : '';
  const badgeHtml = badgeText
    ? `<span class="aurora-pin-badge${state === 'complete' ? ' aurora-pin-badge--complete' : ''}">${badgeText}</span>`
    : state === 'complete'
      ? '<span class="aurora-pin-badge aurora-pin-badge--complete" aria-hidden="true">&#10003;</span>'
      : '';

  const icon = L.divIcon({
    className: 'aurora-leaflet-icon',
    html: `<div class="aurora-pin-wrap">${radarHtml}<div class="${markerClasses}" style="border-color:${borderStyle}"><img src="${iconPath}" alt="" draggable="false" />${badgeHtml}</div></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18],
  });

  obtainableIconCache.set(key, icon);
  return icon;
}

export function getPoiDivIcon(category: PoiCategory): L.DivIcon {
  const cached = poiIconCache.get(category);
  if (cached) return cached;

  const iconPath = getPoiIconPath(category);
  const icon = L.divIcon({
    className: 'aurora-leaflet-icon',
    html: `<div class="aurora-poi-marker"><img src="${iconPath}" alt="" draggable="false" /></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14],
  });

  poiIconCache.set(category, icon);
  return icon;
}
