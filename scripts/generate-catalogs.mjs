import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import vm from 'node:vm';

const ROOT = resolve(process.cwd());
const DATA_DIR = join(ROOT, 'src', 'data');
const MAPS_DATA_DIR = join(DATA_DIR, 'maps');
const CHECKLISTS_DIR = join(ROOT, 'docs', 'checklists');
const SCRATCH_RAW =
  process.argv[2] ||
  'C:\\Users\\kmata\\.gemini\\antigravity\\brain\\3c19a4e0-596b-4e4b-8652-deaacf337006\\scratch\\extracted-wiki-raw.json';

const raw = JSON.parse(readFileSync(SCRATCH_RAW, 'utf8'));

function extractJsArray(html, constName) {
  const marker = `const ${constName} = [`;
  const start = html.indexOf(marker);
  if (start === -1) {
    throw new Error(`Could not find ${constName} in checklist HTML`);
  }
  const arrStart = start + marker.length - 1;
  let depth = 0;
  let inStr = false;
  let quote = '';
  let esc = false;
  for (let i = arrStart; i < html.length; i++) {
    const ch = html[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === quote) inStr = false;
    } else {
      if (ch === '/' && html[i + 1] === '/') {
        while (i < html.length && html[i] !== '\n') i++;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inStr = true;
        quote = ch;
      } else if (ch === '[') {
        depth++;
      } else if (ch === ']') {
        depth--;
        if (depth === 0) {
          const literal = html.slice(arrStart, i + 1);
          return vm.runInNewContext(`(${literal})`);
        }
      }
    }
  }
  throw new Error(`Unbalanced array for ${constName}`);
}

const collectiblesHtml = readFileSync(
  join(CHECKLISTS_DIR, 'metro_exodus_complete_collectibles_checklist_by_gemini.html'),
  'utf8',
);
const gearHtml = readFileSync(
  join(CHECKLISTS_DIR, 'metro_exodus_suit_utility_weapon_mods_checklist_by_gemini.html'),
  'utf8',
);

const RAW_COLLECTIBLES = extractJsArray(collectiblesHtml, 'COLLECTIBLES');
const RAW_GEAR = extractJsArray(gearHtml, 'GEAR_ITEMS');

if (RAW_COLLECTIBLES.length !== 132) {
  throw new Error(`Expected 132 collectibles, got ${RAW_COLLECTIBLES.length}`);
}
if (RAW_GEAR.length !== 63) {
  throw new Error(`Expected 63 gear items, got ${RAW_GEAR.length}`);
}

function roundCoord(n) {
  return Math.round(n * 100) / 100;
}

function getMarkerMap(slug) {
  const map = new Map();
  for (const m of raw[slug].markers) {
    map.set(String(m.id), m);
  }
  return map;
}

function posOf(markerMap, id) {
  const mk = markerMap.get(String(id));
  if (!mk) {
    throw new Error(`Missing raw marker id=${id}`);
  }
  return { x: roundCoord(mk.position[0]), y: roundCoord(mk.position[1]) };
}

function cleanWikiText(text) {
  if (!text) return '';
  return text
    .replace(/<nowiki>(.*?)<\/nowiki>/gi, '$1')
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/^\*\s*/gm, '')
    .replace(/\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanOptionalDesc(text) {
  const c = cleanWikiText(text);
  if (!c || /^#\d+\s+on the map$/i.test(c)) return undefined;
  return c;
}

const CHAPTERS = [
  { id: 'introduction', name: 'Introduction', segment: 'base', order: 1, hasMap: false },
  { id: 'moscow', name: 'Moscow', segment: 'base', order: 2, hasMap: false },
  { id: 'winter', name: 'Winter', segment: 'base', order: 3, hasMap: false },
  { id: 'the-volga', name: 'The Volga', segment: 'base', order: 4, hasMap: true, mapId: 'the-volga' },
  { id: 'spring', name: 'Spring', segment: 'base', order: 5, hasMap: false },
  { id: 'yamantau', name: 'Yamantau', segment: 'base', order: 6, hasMap: true, mapId: 'yamantau' },
  { id: 'the-caspian', name: 'The Caspian', segment: 'base', order: 7, hasMap: true, mapId: 'the-caspian' },
  { id: 'summer', name: 'Summer', segment: 'base', order: 8, hasMap: false },
  { id: 'the-taiga', name: 'The Taiga', segment: 'base', order: 9, hasMap: true, mapId: 'the-taiga' },
  { id: 'autumn', name: 'Autumn', segment: 'base', order: 10, hasMap: false },
  { id: 'the-dead-city', name: 'The Dead City', segment: 'base', order: 11, hasMap: true, mapId: 'the-dead-city' },
  { id: 'endings', name: 'Endings', segment: 'base', order: 12, hasMap: false },
  { id: 'the-two-colonels', name: 'The Two Colonels', segment: 'dlc', order: 13, hasMap: false },
  { id: 'sams-story', name: "Sam's Story (Vladivostok)", segment: 'dlc', order: 14, hasMap: true, mapId: 'vladivostok' },
];

const CHAPTER_NAME_TO_ID = {
  Moscow: 'moscow',
  Winter: 'winter',
  'The Volga': 'the-volga',
  Spring: 'spring',
  Yamantau: 'yamantau',
  'The Caspian': 'the-caspian',
  Summer: 'summer',
  'The Taiga': 'the-taiga',
  Autumn: 'autumn',
  'The Dead City': 'the-dead-city',
  'DLC: Two Colonels': 'the-two-colonels',
  'The Two Colonels': 'the-two-colonels',
  "DLC: Sam's Story": 'sams-story',
  "Sam's Story": 'sams-story',
};

const COLLECTIBLE_TYPE_TO_CAT = {
  Diary: 'diary',
  Postcard: 'postcard',
  'Sheet Music': 'sheet_music',
  'Night Hunter Stash': 'night_hunter_stash',
  'Crew Item': 'side_item',
};

const GEAR_TYPE_TO_CAT = {
  suit: 'suit_upgrade',
  suit_dlc: 'suit_upgrade',
  weapon: 'base_weapon',
  mod: 'weapon_upgrade',
};

const WEAPON_KEYWORDS = [
  'Flamethrower',
  'Sammy',
  'Stallion',
  'Helsing',
  'Bulldog',
  'Shambler',
  'Valve',
  'Gatling',
  'Tikhar',
  'Bastard',
  'Ashot',
  'Kalash',
  'Revolver',
];

function inferWeapon(item) {
  const haystack = `${item.name} ${item.slot}`;
  for (const w of WEAPON_KEYWORDS) {
    if (haystack.toLowerCase().includes(w.toLowerCase())) {
      return w;
    }
  }
  return undefined;
}

const MISSABLE_TAGS = new Set(['Missable', 'Switch Required', 'Key Needed', 'Tripwires']);

function buildItems() {
  const items = [];
  const colByIdx = new Map();
  const gearByIdx = new Map();

  for (const c of RAW_COLLECTIBLES) {
    const chapterId = CHAPTER_NAME_TO_ID[c.chapter];
    if (!chapterId) throw new Error(`Unknown collectible chapter: ${c.chapter}`);
    const category = COLLECTIBLE_TYPE_TO_CAT[c.type];
    if (!category) throw new Error(`Unknown collectible type: ${c.type}`);

    const id = `col-${String(c.id).padStart(3, '0')}`;
    const entry = {
      id,
      chapterId,
      category,
      checklistGroup: 'collectibles',
      checklistIndex: c.id,
      name: c.name,
      description: c.location,
    };
    if (c.tag) {
      entry.tag = c.tag;
      if (MISSABLE_TAGS.has(c.tag)) {
        entry.missableNote = `${c.tag}: ${c.location}`;
      }
    }
    items.push(entry);
    colByIdx.set(c.id, entry);
  }

  for (const g of RAW_GEAR) {
    const chapterId = CHAPTER_NAME_TO_ID[g.chapter];
    if (!chapterId) throw new Error(`Unknown gear chapter: ${g.chapter}`);
    const category = GEAR_TYPE_TO_CAT[g.type];
    if (!category) throw new Error(`Unknown gear type: ${g.type}`);

    const id = `gear-${String(g.id).padStart(2, '0')}`;
    const weapon = inferWeapon(g);
    const entry = {
      id,
      chapterId,
      category,
      checklistGroup: 'gear-mods',
      checklistIndex: g.id,
      name: g.name,
      description: g.location,
      slot: g.slot,
    };
    if (weapon) entry.weapon = weapon;
    if (g.tag) {
      entry.tag = g.tag;
      if (MISSABLE_TAGS.has(g.tag)) {
        entry.missableNote = `${g.tag}: ${g.location}`;
      }
    }
    items.push(entry);
    gearByIdx.set(g.id, entry);
  }

  return { items, colByIdx, gearByIdx };
}

const { items, colByIdx, gearByIdx } = buildItems();
const itemById = new Map(items.map((it) => [it.id, it]));

function cId(idx) {
  const it = colByIdx.get(idx);
  if (!it) throw new Error(`Missing collectible #${idx}`);
  return it.id;
}

function gId(idx) {
  const it = gearByIdx.get(idx);
  if (!it) throw new Error(`Missing gear #${idx}`);
  return it.id;
}

/**
 * Helper to register a pin on a region map and set reverse pinId links on every item in itemIds
 * that doesn't already have a primary pinId.
 */
function registerPin(pins, pinDef) {
  const { id, x, y, category, title, description, itemIds } = pinDef;
  if (!itemIds || itemIds.length === 0) {
    throw new Error(`Pin ${id} has empty itemIds`);
  }
  const primaryCat = category ?? itemById.get(itemIds[0]).category;
  const pin = { id, x, y, category: primaryCat, title, itemIds };
  if (description) pin.description = description;
  pins.push(pin);

  for (const iid of itemIds) {
    const it = itemById.get(iid);
    if (!it) throw new Error(`Pin ${id} references unknown item ${iid}`);
    if (!it.pinId) {
      it.pinId = id;
    }
  }
}

// ---------- VOLGA POIs & PINS ----------
const volgaMk = getMarkerMap('volga');
const volgaPois = [];
const volgaPins = [];
const VOLGA_POI_CAT_MAP = { 1: 'safehouse', 3: 'bandit_camp', 4: 'mutant_nest', 6: 'rowboat' };
for (const m of raw.volga.markers) {
  const poiCat = VOLGA_POI_CAT_MAP[m.categoryId];
  if (poiCat) {
    const poi = {
      id: `volga-poi-${m.id}`,
      x: roundCoord(m.position[0]),
      y: roundCoord(m.position[1]),
      category: poiCat,
      title: cleanWikiText(m.popup?.title) || poiCat.replace(/_/g, ' '),
    };
    const desc = cleanOptionalDesc(m.popup?.description);
    if (desc) poi.description = desc;
    volgaPois.push(poi);
  }
}

// Volga Collectibles (13 diaries + 5 postcards + 2 crew items)
const volgaWikiPairs = [
  // Diaries #12..#24 mapped to collectibles #15,#16,#18,#20,#21,#22,#24,#25,#26,#27,#28,#30,#32
  [85, [cId(15)]],
  [84, [cId(16)]],
  [83, [cId(18)]],
  [86, [cId(20)]],
  [50, [cId(21)]],
  [79, [cId(22)]],
  [82, [cId(24)]],
  [78, [cId(25)]],
  [54, [cId(26)]],
  [75, [cId(27)]],
  [89, [cId(28)]],
  [88, [cId(30)]],
  [87, [cId(32)]],
  // Postcards #3..#7
  [69, [cId(14)]],
  [81, [cId(17)]],
  [62, [cId(23)]],
  [58, [cId(29)]],
  [63, [cId(33)]],
  // Crew Items
  [17, [cId(19)]], // Stepan's Guitar
  [11, [cId(31)]], // Nastya's Teddy Bear
  // Suit Upgrades (8)
  [65, [gId(3)]],  // Compass
  [43, [gId(4)]],  // Extended Filter
  [41, [gId(5)]],  // Ammo Pouches
  [42, [gId(6)]],  // Throwing Weapons Harness
  [39, [gId(7)]],  // Reinforced Helmet
  [72, [gId(8)]],  // Battery Charge Controller
  [40, [gId(9)]],  // Metal Detector
  [45, [gId(10)]], // Night Vision Goggles
  // Mapped Weapon Mods
  [95, [gId(14)]], // Kalash 4x Scope
  [98, [gId(15)]], // Kalash Short Barrel & Suppressor + Reflex Sight
  [91, [gId(16)]], // Kalash 45-Round Extended Mag
  [93, [gId(17)]], // Kalash Heavy Stock & Semi-Grip Stock
  [100, [gId(18)]], // Ashot Double Barrels & Suppressor
  [96, [gId(21)]], // Revolver 8-Shot Cylinder
];
for (const [mkId, ids] of volgaWikiPairs) {
  const pos = posOf(volgaMk, mkId);
  const firstItem = itemById.get(ids[0]);
  registerPin(volgaPins, {
    id: `volga-pin-${mkId}`,
    ...pos,
    category: firstItem.category,
    title: firstItem.name,
    description: firstItem.description,
    itemIds: ids,
  });
}

const volgaMap = {
  id: 'the-volga',
  chapterId: 'the-volga',
  name: 'The Volga',
  segment: 'base',
  bounds: [2048, 2048],
  imagePath: '/assets/maps/volga.webp',
  pins: volgaPins,
  pois: volgaPois,
};

// ---------- YAMANTAU PINS (0 POIs) ----------
const yamantauMk = getMarkerMap('yamantau');
const yamantauDiary1Pos = posOf(yamantauMk, 1);
const yamantauPins = [];
const yamantauPinDefs = [
  ['yamantau-pin-diary-01', yamantauDiary1Pos.x, yamantauDiary1Pos.y, [cId(35)], false],
  ['yamantau-pin-postcard-08', 955, 1695, [cId(36)], true],
  ['yamantau-pin-diary-02', 1015, 1715, [cId(37)], true],
  ['yamantau-pin-nv-scope', 1085, 1710, [gId(23)], true],
  ['yamantau-pin-diary-03', 955, 1775, [cId(38)], true],
  ['yamantau-pin-gatling', 1035, 1785, [gId(22)], true],
  ['yamantau-pin-diary-04', 1100, 1780, [cId(39)], true],
  ['yamantau-pin-postcard-09', 965, 1845, [cId(40)], true],
  ['yamantau-pin-diary-05', 1035, 1855, [cId(41)], true],
  ['yamantau-pin-diary-06', 1105, 1845, [cId(42)], true],
];
for (const [pinId, x, y, ids, est] of yamantauPinDefs) {
  const first = itemById.get(ids[0]);
  registerPin(yamantauPins, {
    id: pinId,
    x,
    y,
    category: first.category,
    title: first.name,
    description: est ? `${first.description} (Estimated map coordinate)` : first.description,
    itemIds: ids,
  });
}

const yamantauMap = {
  id: 'yamantau',
  chapterId: 'yamantau',
  name: 'Yamantau',
  segment: 'base',
  bounds: [2048, 2048],
  imagePath: '/assets/maps/yamantau.webp',
  pins: yamantauPins,
  pois: [],
};

// ---------- CASPIAN POIs & PINS ----------
const caspianMk = getMarkerMap('caspian');
const caspianPois = [];
const caspianPins = [];
const CASPIAN_POI_CAT_MAP = { 1: 'mutant_nest', 3: 'safehouse', 5: 'bandit_camp' };
for (const m of raw.caspian.markers) {
  let poiCat = CASPIAN_POI_CAT_MAP[m.categoryId];
  let title = cleanWikiText(m.popup?.title);
  let desc = cleanOptionalDesc(m.popup?.description);
  if (String(m.id) === '53') {
    poiCat = 'safehouse';
    title = 'Optional Safehouse';
  } else if (String(m.id) === '68') {
    poiCat = 'craft_bench';
    title = "The Hermit's Workbench";
    desc = 'Found after clearing a room with spiders. Includes a crafting workbench.';
  }
  if (poiCat) {
    const poi = { id: `caspian-poi-${m.id}`, x: roundCoord(m.position[0]), y: roundCoord(m.position[1]), category: poiCat, title };
    if (desc) poi.description = desc;
    caspianPois.push(poi);
  }
}

const caspianWikiPairs = [
  // Diaries (12)
  [50, [cId(44)]],
  [51, [cId(45)]],
  [78, [cId(46)]],
  [75, [cId(48)]],
  [76, [cId(49)]],
  [77, [cId(50)]],
  [59, [cId(52)]],
  [80, [cId(53)]],
  [54, [cId(54)]],
  [81, [cId(55)]],
  [63, [cId(57)]],
  [61, [cId(59)]],
  // Postcards (5)
  [48, [cId(43)]],
  [58, [cId(47)]],
  [62, [cId(56)]],
  [82, [cId(58)]],
  [41, [cId(60)]],
  // Suit Upgrades (5)
  [52, [gId(24)]], // Motion Scanner
  [79, [gId(25)]], // Extra Bright Flashlight
  [55, [gId(26)]], // Armored Glass
  [24, [gId(27)]], // NVD Amplifier
  [27, [gId(28)]], // Consumables Carrier
  // Weapon & Mod Pins (including bundled caches)
  [87, [gId(30)]], // Valve Sniper Rifle
  [86, [gId(39)]], // Shambler Duckbill Choke & 10-Round Box Mag
  [85, [gId(38), gId(32)]], // Outpost: Green Laser Sight + Backup NV Scope/Valve Mod
  [84, [gId(36)]], // Ashot Four Barrels (Quad Barrel)
];
for (const [mkId, ids] of caspianWikiPairs) {
  const pos = posOf(caspianMk, mkId);
  const first = itemById.get(ids[0]);
  registerPin(caspianPins, {
    id: `caspian-pin-${mkId}`,
    ...pos,
    category: first.category,
    title: ids.length > 1 ? 'Outpost Weapons & Optics Cache' : first.name,
    description:
      ids.length > 1
        ? 'Green Laser Sight plus backup Night Vision Scope and Valve attachments.'
        : first.description,
    itemIds: ids,
  });
}

// Estimated pin for Giul's Mother's Photograph next to Comms Bunker archive
registerPin(caspianPins, {
  id: 'caspian-pin-giul-photo',
  x: 838,
  y: 1352,
  category: 'side_item',
  title: itemById.get(cId(51)).name,
  description: `${itemById.get(cId(51)).description} (Estimated map coordinate)`,
  itemIds: [cId(51)],
});

const caspianMap = {
  id: 'the-caspian',
  chapterId: 'the-caspian',
  name: 'The Caspian',
  segment: 'base',
  bounds: [2048, 2048],
  imagePath: '/assets/maps/caspian.webp',
  pins: caspianPins,
  pois: caspianPois,
};

// ---------- TAIGA POIs & PINS ----------
const taigaMk = getMarkerMap('taiga');
const taigaPois = [];
const taigaPins = [];
const TAIGA_POI_CAT_MAP = { 1: 'bonfire', 2: 'bandit_camp', 4: 'wolf_den', 7: 'craft_bench', 8: 'rowboat' };
for (const m of raw.taiga.markers) {
  const poiCat = TAIGA_POI_CAT_MAP[m.categoryId];
  if (poiCat) {
    let title = cleanWikiText(m.popup?.title) || poiCat.replace(/_/g, ' ');
    if (title === 'Children of the Forest camp') title = 'Children of the Forest Camp';
    taigaPois.push({ id: `taiga-poi-${m.id}`, x: roundCoord(m.position[0]), y: roundCoord(m.position[1]), category: poiCat, title });
  }
}

// Taiga Diaries (18) — preserve wiki marker IDs 9,10,13..28 mapped to collectibles #63,#64,#66..#80,#82,#83
const taigaDiaryPairs = [
  [9, cId(63)],
  [10, cId(64)],
  [13, cId(66)],
  [14, cId(67)],
  [15, cId(68)],
  [16, cId(69)],
  [17, cId(70)],
  [18, cId(71)],
  [19, cId(72)],
  [20, cId(73)],
  [21, cId(74)],
  [22, cId(75)],
  [23, cId(77)],
  [24, cId(78)],
  [25, cId(79)],
  [26, cId(80)],
  [27, cId(82)],
  [28, cId(83)],
];
// Taiga Postcards (5) — wiki marker IDs 12,30,31,32,33
const taigaPostcardPairs = [
  [12, cId(62)],
  [30, cId(65)],
  [31, cId(76)],
  [32, cId(81)],
  [33, cId(84)],
];
for (const [mkId, iid] of [...taigaDiaryPairs, ...taigaPostcardPairs]) {
  const pos = posOf(taigaMk, mkId);
  const it = itemById.get(iid);
  registerPin(taigaPins, {
    id: `taiga-pin-${mkId}`,
    ...pos,
    category: it.category,
    title: it.name,
    description: it.description,
    itemIds: [iid],
  });
}

// Taiga Helsing Crossbow & upgrades (5 estimated pins)
const taigaWeaponDefs = [
  ['taiga-pin-helsing-base', 295, 135, gId(40)],
  ['taiga-pin-helsing-compound', 485, 225, gId(41)],
  ['taiga-pin-helsing-twin-bow', 755, 1160, gId(42)],
  ['taiga-pin-helsing-8bolt', 640, 745, gId(43)],
  ['taiga-pin-helsing-heavy-stock', 785, 1525, gId(44)],
];
for (const [pinId, x, y, iid] of taigaWeaponDefs) {
  const it = itemById.get(iid);
  registerPin(taigaPins, {
    id: pinId,
    x,
    y,
    category: it.category,
    title: it.name,
    description: `${it.description} (Estimated map coordinate)`,
    itemIds: [iid],
  });
}

const taigaMap = {
  id: 'the-taiga',
  chapterId: 'the-taiga',
  name: 'The Taiga',
  segment: 'base',
  bounds: [2048, 2048],
  imagePath: '/assets/maps/taiga.webp',
  pins: taigaPins,
  pois: taigaPois,
};

// ---------- DEAD CITY POIs & PINS ----------
const deadCityMk = getMarkerMap('dead-city');
const deadCityPois = [];
const deadCityPins = [];
for (const m of raw['dead-city'].markers) {
  if (String(m.categoryId) === '1') {
    deadCityPois.push({
      id: `dead-city-poi-${m.id}`,
      x: roundCoord(m.position[0]),
      y: roundCoord(m.position[1]),
      category: 'craft_bench',
      title: 'Craft Bench',
    });
  }
}

const deadCityWikiPairs = [
  [2, cId(86)], // Postcard 20 (fixed duplicate "Postcard 21")
  [3, cId(87)], // Radiogram Transcript
  [4, cId(88)], // Weathered Report
  [6, cId(89)], // Postcard 21
  [5, cId(90)], // Orders
  [7, cId(91)], // Notebook
  [8, cId(92)], // Worn-Out Diary
  [10, cId(93)], // Browned Note
];
for (const [mkId, iid] of deadCityWikiPairs) {
  const pos = posOf(deadCityMk, mkId);
  const it = itemById.get(iid);
  registerPin(deadCityPins, {
    id: `dead-city-pin-${mkId}`,
    ...pos,
    category: it.category,
    title: it.name,
    description: it.description,
    itemIds: [iid],
  });
}

// Estimated Research Institute pins (#70 & #71)
registerPin(deadCityPins, {
  id: 'dead-city-pin-dusty-notebook',
  x: 1340,
  y: 1225,
  category: 'diary',
  title: itemById.get(cId(94)).name,
  description: `${itemById.get(cId(94)).description} (Estimated map coordinate)`,
  itemIds: [cId(94)],
});
registerPin(deadCityPins, {
  id: 'dead-city-pin-shopping-list',
  x: 1380,
  y: 1310,
  category: 'diary',
  title: itemById.get(cId(95)).name,
  description: `${itemById.get(cId(95)).description} (Estimated map coordinate)`,
  itemIds: [cId(95)],
});

const deadCityMap = {
  id: 'the-dead-city',
  chapterId: 'the-dead-city',
  name: 'The Dead City',
  segment: 'base',
  bounds: [2048, 2048],
  imagePath: '/assets/maps/dead-city.webp',
  pins: deadCityPins,
  pois: deadCityPois,
};

// ---------- VLADIVOSTOK (SAM'S STORY DLC) POIs & PINS ----------
const vladMk = getMarkerMap('vladivostok');
const vladPois = [];
const vladPins = [];
for (const m of raw.vladivostok.markers) {
  if (String(m.categoryId) === '1') {
    vladPois.push({ id: `vladivostok-poi-${m.id}`, x: roundCoord(m.position[0]), y: roundCoord(m.position[1]), category: 'motorboat', title: 'Motorboat' });
  } else if (String(m.categoryId) === '4') {
    vladPois.push({ id: `vladivostok-poi-${m.id}`, x: roundCoord(m.position[0]), y: roundCoord(m.position[1]), category: 'craft_bench', title: 'Craft Bench' });
  }
}

const vladWikiPairs = [
  // Verified Diaries (3)
  [1, [cId(105)], 'Note to Korzh'],
  [6, [cId(107)], 'Absence Note'],
  [9, [cId(110)], "Survivor's Note"],
  // Verified Sheet Music (9)
  [7, [cId(108)], 'Melody 1'],
  [23, [cId(109)], 'Melody 2'],
  [10, [cId(113)], 'Melody 3'],
  [13, [cId(116)], 'Melody 4'],
  [18, [cId(118)], 'Melody 5'],
  [31, [cId(122)], 'Melody 6'],
  [32, [cId(123)], 'Melody 7'],
  [35, [cId(127)], 'Melody 8'],
  [36, [cId(128)], 'Melody 9'],
  // Night Hunter Stashes & Bundled Suit/Weapon Upgrades
  [20, [cId(106)], 'Night Hunter Stash #1'],
  [24, [cId(111)], 'Night Hunter Stash #2'],
  [25, [cId(112), gId(50)], 'Night Hunter Stash #3 & Battery Controller'],
  [26, [cId(115)], 'Night Hunter Stash #4'],
  [14, [cId(117), gId(51)], 'Night Hunter Stash #5 & Reinforced Helmet'],
  [28, [cId(121)], 'Night Hunter Stash #6'],
  [33, [cId(126), gId(53), gId(63)], 'Night Hunter Stash #7, Consumables & Stallion Full-Auto'],
  [37, [cId(130)], 'Night Hunter Stash #8'],
  // Suit Upgrades (unbundled)
  [2, [gId(48)], "Night Vision Goggles (Sam's Story)"],
  [3, [gId(49)], "Throwing Weapons Harness (Sam's Story)"],
  [16, [gId(52)], "Ammo Pouches (Sam's Story)"],
  // Sammy & Stallion Weapon Mods
  [21, [gId(58)], 'Sammy Burst Fire System & Standard Mag'],
  [34, [gId(59)], 'Sammy Semi-Auto System & Sniper Stock'],
  [30, [gId(60)], 'Sammy Heavy Stock & High-Capacity Mag'],
  [27, [gId(61)], 'Stallion Suppressor, Balanced Grip & Reflex Sight'],
  [22, [gId(62)], 'Stallion High-Capacity Mag'],
];
for (const [mkId, ids, title] of vladWikiPairs) {
  const pos = posOf(vladMk, mkId);
  const first = itemById.get(ids[0]);
  registerPin(vladPins, {
    id: `vladivostok-pin-${mkId}`,
    ...pos,
    category: first.category,
    title,
    description: ids.length > 1 ? ids.map((iid) => itemById.get(iid).name).join(' · ') : first.description,
    itemIds: ids,
  });
}

// Estimated pins for remaining 8 Sam's Story diaries (#4..#11)
const vladExtraDiaryPins = [
  ['vladivostok-pin-diary-04', 452, 585, cId(114)],
  ['vladivostok-pin-diary-05', 505, 600, cId(119)],
  ['vladivostok-pin-diary-06', 572, 560, cId(120)],
  ['vladivostok-pin-diary-07', 635, 515, cId(124)],
  ['vladivostok-pin-diary-08', 672, 480, cId(125)],
  ['vladivostok-pin-diary-09', 618, 415, cId(129)],
  ['vladivostok-pin-diary-10', 612, 315, cId(131)],
  ['vladivostok-pin-diary-11', 642, 235, cId(132)],
];
for (const [pinId, x, y, iid] of vladExtraDiaryPins) {
  const it = itemById.get(iid);
  registerPin(vladPins, {
    id: pinId,
    x,
    y,
    category: it.category,
    title: it.name,
    description: `${it.description} (Estimated map coordinate)`,
    itemIds: [iid],
  });
}

const vladivostokMap = {
  id: 'vladivostok',
  chapterId: 'sams-story',
  name: "Vladivostok (Sam's Story)",
  segment: 'dlc',
  bounds: [1024, 1024],
  imagePath: '/assets/maps/vladivostok.webp',
  pins: vladPins,
  pois: vladPois,
};

// ---------- ACHIEVEMENTS (68 total: 58 Standard + 10 Hidden; 49 Base + 3 NG+/Iron + 8 Two Colonels + 8 Sam's Story) ----------
const HIDDEN_ACHIEVEMENT_IDS = new Set([
  'righteous-vengeance',
  'duke',
  'alyosha',
  'your-destination',
  'damir',
  'eternal-voyage',
  'full-strength',
  'brakeman',
  'ttc-dodge-master',
  'carmaheddon',
]);

const NG_PLUS_ACHIEVEMENT_IDS = new Set(['toy-seller', 'mutation', 'iron-mode']);

function deriveAchievementLocationGroup(a) {
  if (NG_PLUS_ACHIEVEMENT_IDS.has(a.id)) return 'ng-plus';
  if (a.chapterId === 'moscow') return 'moscow';
  if (a.chapterId === 'winter' || a.chapterId === 'summer') return 'aurora-summer';
  if (a.chapterId === 'the-volga') return 'the-volga';
  if (a.chapterId === 'yamantau') return 'yamantau';
  if (a.chapterId === 'the-caspian') return 'the-caspian';
  if (a.chapterId === 'the-taiga') return 'the-taiga';
  if (
    a.chapterId === 'the-dead-city' ||
    a.id === 'full-strength' ||
    a.id === 'eternal-voyage' ||
    a.id === 'your-destination'
  ) {
    return 'the-dead-city';
  }
  if (a.chapterId === 'the-two-colonels') return 'the-two-colonels';
  if (a.chapterId === 'sams-story') return 'sams-story';
  return 'general';
}

function deriveAchievementGroup(a) {
  if (NG_PLUS_ACHIEVEMENT_IDS.has(a.id)) return 'ng_plus';
  if (a.chapterId === 'the-two-colonels') return 'two_colonels';
  if (a.chapterId === 'sams-story') return 'sams_story';
  return 'base';
}

const RAW_ACHIEVEMENTS = [
  { id: 'exodus', storefrontIds: { steamApiName: 'exodus' }, segment: 'base', chapterId: 'moscow', name: 'Exodus', description: 'Complete the MOSCOW level.' },
  { id: 'aurora', storefrontIds: { steamApiName: 'aurora' }, segment: 'base', chapterId: 'winter', name: 'Aurora', description: 'Name the locomotive.' },
  { id: 'martian', storefrontIds: { steamApiName: 'martian' }, segment: 'base', name: 'Martian', description: 'Patch the Gasmask.' },
  { id: 'regatta', storefrontIds: { steamApiName: 'regatta' }, segment: 'base', chapterId: 'the-volga', name: 'Regatta', description: 'Get into a boat.' },
  { id: 'gunsmith', storefrontIds: { steamApiName: 'gunsmith' }, segment: 'base', name: 'Gunsmith', description: 'Install a modification of each category on a single weapon.' },
  { id: 'railwayman', storefrontIds: { steamApiName: 'railwayman' }, segment: 'base', chapterId: 'the-volga', name: 'Railwayman', description: 'Get into the Trolley.' },
  { id: 'handyman', storefrontIds: { steamApiName: 'constructor' }, segment: 'base', name: 'Handyman', description: 'Spend 500 consumable resources on crafting.', maxProgress: 500 },
  { id: 'long-distance-passenger', storefrontIds: { steamApiName: 'long_distance_passenger' }, segment: 'base', chapterId: 'the-volga', name: 'Long distance passenger', description: 'Find the passenger train car.', isMissable: true },
  { id: 'lower-the-bridge', storefrontIds: { steamApiName: 'lower_the_b' }, segment: 'base', chapterId: 'the-volga', name: 'Lower the Bridge', description: 'Complete the VOLGA level.' },
  { id: 'spoiled-dinner', storefrontIds: { steamApiName: 'spoiled_dinner' }, segment: 'base', chapterId: 'yamantau', name: 'Spoiled dinner', description: 'Complete the YAMANTAU level.' },
  { id: 'driver', storefrontIds: { steamApiName: 'driver' }, segment: 'base', chapterId: 'the-caspian', name: 'Driver', description: 'Drive the Bukhanka.' },
  { id: 'complete-road-map', storefrontIds: { steamApiName: 'all_road_map' }, segment: 'base', chapterId: 'the-caspian', name: 'Complete road map', description: 'Find maps in the laboratory.' },
  { id: 'silent-marksman', storefrontIds: { steamApiName: 'silent_marksman' }, segment: 'base', name: 'Silent marksman', description: 'Kill 30 enemies with Tikhar.' },
  { id: 'friend-of-the-crew', storefrontIds: { steamApiName: 'crew_friend' }, segment: 'base', chapterId: 'the-volga', name: 'Friend of the Crew', description: 'Find the guitar and teddy bear on the VOLGA level.', isMissable: true },
  { id: 'new-order', storefrontIds: { steamApiName: 'new_order' }, segment: 'base', chapterId: 'the-caspian', name: 'New order', description: 'Complete the CASPIAN level.' },
  { id: 'gorko', storefrontIds: { steamApiName: 'gorko' }, segment: 'base', chapterId: 'summer', name: "Gor'ko!", description: 'Attend the wedding on the SUMMER level.', isMissable: true },
  { id: 'sword-of-damocles', storefrontIds: { steamApiName: 'sword_of_damocles' }, segment: 'base', chapterId: 'the-taiga', name: 'Sword of Damocles', description: 'Complete the TAIGA level.' },
  { id: 'putrification', storefrontIds: { steamApiName: 'putrification' }, segment: 'base', chapterId: 'the-dead-city', name: 'Putrification', description: 'Pass the putrid tunnel.' },
  { id: 'saboteur', storefrontIds: { steamApiName: 'polite_saboteur' }, segment: 'base', name: 'Saboteur', description: 'Melee-kill or stun 50 enemies.', maxProgress: 50 },
  { id: 'antibiotic', storefrontIds: { steamApiName: 'mutant_killer' }, segment: 'base', name: 'Antibiotic', description: 'Kill 300 mutants.', maxProgress: 300 },
  { id: 'fisherman', storefrontIds: { steamApiName: 'fisherman' }, segment: 'base', chapterId: 'the-volga', name: 'Fisherman', description: 'Kill the Catfish.', isMissable: true },
  { id: 'master-of-the-forest', storefrontIds: { steamApiName: 'master_of_the_forest' }, segment: 'base', chapterId: 'the-taiga', name: 'Master of the Forest', description: 'Stand your ground against the Bear at the first encounter.' },
  { id: 'join-us-on-air', storefrontIds: { steamApiName: 'on_the_air' }, segment: 'base', name: 'Join us on air', description: 'Find a tune on the radio.' },
  { id: 'robin-hood', storefrontIds: { steamApiName: 'robin_hood' }, segment: 'base', name: 'Robin Hood', description: 'Kill 30 enemies with Crossbow.' },
  { id: 'headhunter', storefrontIds: { steamApiName: 'headhunter' }, segment: 'base', name: 'Headhunter', description: 'Kill 300 human enemies.', maxProgress: 300 },
  { id: '5-oclock', storefrontIds: { steamApiName: '5oclock' }, segment: 'base', chapterId: 'the-taiga', name: "5 o'clock", description: "Take part in the Admiral's tea party on the TAIGA level.", isMissable: true },
  { id: 'ttc-new-year', storefrontIds: { steamApiName: 'dlc_01_new_year' }, segment: 'dlc', chapterId: 'the-two-colonels', name: 'New Year', description: 'Celebrated the New Year in THE TWO COLONELS Chapter.' },
  { id: 'ttc-duty-and-conscience', storefrontIds: { steamApiName: 'dlc_01_duty_and_conscience' }, segment: 'dlc', chapterId: 'the-two-colonels', name: 'Duty and conscience', description: 'Make a moral choice in THE TWO COLONELS Chapter.' },
  { id: 'ttc-father-and-son', storefrontIds: { steamApiName: 'dlc_01_father_and_son' }, segment: 'dlc', chapterId: 'the-two-colonels', name: 'Father and son', description: 'Provide guidance for Kirill in THE TWO COLONELS Chapter.' },
  { id: 'ttc-real-colonel', storefrontIds: { steamApiName: 'dlc_01_real_colonel' }, segment: 'dlc', chapterId: 'the-two-colonels', name: 'Real Colonel', description: 'Complete THE TWO COLONELS Chapter.' },
  { id: 'guide', storefrontIds: { steamApiName: 'guide' }, segment: 'base', chapterId: 'the-dead-city', name: 'Guide', description: 'Pass the Research Facility without killing a Blind One on the DEAD CITY level.', isMissable: true },
  { id: 'firebird', storefrontIds: { steamApiName: 'firebird' }, segment: 'base', name: 'Firebird', description: 'Kill a demon with fire.' },
  { id: 'ss-last-hero', storefrontIds: { steamApiName: 'dlc_02_the_last_hero' }, segment: 'dlc', chapterId: 'sams-story', name: 'The Last Hero', description: "Complete the SAM'S STORY chapter." },
  { id: 'professional', storefrontIds: { steamApiName: 'professional' }, segment: 'base', name: 'Professional', description: 'Make at least one kill with every ranged weapon.', maxProgress: 10 },
  { id: 'last-breath', storefrontIds: { steamApiName: 'last_minute_man' }, segment: 'base', name: 'Last Breath', description: 'After running out of filters in a hazard zone, craft a new one while suffocating.' },
  { id: 'kaleidoscope', storefrontIds: { steamApiName: 'kaleidoscope' }, segment: 'base', name: 'Kaleidoscope', description: 'Kill 3 enemies using sniper scope while wearing the Gas mask and using the Night Vision goggles.' },
  { id: 'tidyman', storefrontIds: { steamApiName: 'tidyman' }, segment: 'base', name: 'Tidyman', description: 'Spend 500 chemical resources on cleaning weapons.' },
  { id: 'ss-trapper', storefrontIds: { steamApiName: 'dlc_02_trapper' }, segment: 'dlc', chapterId: 'sams-story', name: 'Trapper', description: "Set all 5 traps in the SAM'S STORY chapter as the Captain requests.", isMissable: true },
  { id: 'decommunization', storefrontIds: { steamApiName: 'decommunization' }, segment: 'base', chapterId: 'the-taiga', name: 'Decommunization', description: "Destroy the biggest statue in front of the children's camp on the TAIGA level.", isMissable: true },
  { id: 'ss-lord-of-war', storefrontIds: { steamApiName: 'dlc_02_lord_of_war' }, segment: 'dlc', chapterId: 'sams-story', name: 'Lord of War', description: "Collect all the upgrades for Sammy rifle and Stallion pistol in the SAM'S STORY chapter.", isMissable: true },
  { id: 'roller-coaster', storefrontIds: { steamApiName: 'roller_coaster' }, segment: 'base', chapterId: 'the-caspian', name: 'Roller coaster', description: 'Use the bucket lift on the CASPIAN level to reach the Oasis.' },
  { id: 'ss-cinephile', storefrontIds: { steamApiName: 'dlc_02_cinephile' }, segment: 'dlc', chapterId: 'sams-story', name: 'Cinephile', description: "Organize a documentary screening in the SAM'S STORY chapter.", isMissable: true },
  { id: 'dressed-for-success', storefrontIds: { steamApiName: 'full_armor_set' }, segment: 'base', name: 'Dressed for Success', description: "Find all upgrades for Artyom's suit.", isMissable: true },
  { id: 'stay-back', storefrontIds: { steamApiName: 'sniper' }, segment: 'base', name: 'Stand back', description: 'Kill 50 enemies at long distance.' },
  { id: 'ss-untouchable', storefrontIds: { steamApiName: 'dlc_02_untouchable' }, segment: 'dlc', chapterId: 'sams-story', name: 'Untouchable', description: "Complete SAM'S STORY on Normal or higher difficulty without dying in Batwing encounters.", isMissable: true },
  { id: 'ss-man-of-principle', storefrontIds: { steamApiName: 'dlc_02_a_man_of_principle' }, segment: 'dlc', chapterId: 'sams-story', name: 'A Man of Principle', description: "Complete the SAM'S STORY chapter earning the Captain's full trust.", isMissable: true },
  { id: 'hardcore', storefrontIds: { steamApiName: 'hardcore' }, segment: 'base', chapterId: 'endings', name: 'Hardcore', description: 'Complete the game in Ranger Hardcore mode.' },
  { id: 'ttc-the-whole-picture', storefrontIds: { steamApiName: 'dlc_01_the_whole_picture' }, segment: 'dlc', chapterId: 'the-two-colonels', name: 'The whole picture', description: 'Find all 9 hidden Diary pages in THE TWO COLONELS Chapter.', isMissable: true },
  { id: 'ttc-quite-heavy', storefrontIds: { steamApiName: 'dlc_01_quite_heavy' }, segment: 'dlc', chapterId: 'the-two-colonels', name: "Mind you, it's quite heavy!", description: "Kill 3 Nosalises with flamethrower's melee attack in THE TWO COLONELS Chapter.", isMissable: true },
  { id: 'old-world-pictures', storefrontIds: { steamApiName: 'old_world_pictures' }, segment: 'base', name: 'Old world pictures', description: 'Find all 21 post cards.', isMissable: true, maxProgress: 21 },
  { id: 'forest-child', storefrontIds: { steamApiName: 'forest_child' }, segment: 'base', chapterId: 'the-taiga', name: 'Forest child', description: 'Complete the TAIGA level without attacking anyone or getting noticed.', isMissable: true },
  { id: 'ss-great-owl', storefrontIds: { steamApiName: 'dlc_02_great_owl' }, segment: 'dlc', chapterId: 'sams-story', name: 'Great Owl', description: "Find all the Night Hunters' secret stashes in the SAM'S STORY chapter.", isMissable: true },
  { id: 'librarian', storefrontIds: { steamApiName: 'librarian' }, segment: 'base', name: 'Librarian', description: 'Find all 70 hidden Diary pages.', isMissable: true, maxProgress: 70 },
  { id: 'mutation', storefrontIds: { steamApiName: 'mutation_1' }, segment: 'base', chapterId: 'endings', name: 'Mutation', description: 'Complete the game in New Game+ mode using any modification.' },
  { id: 'ttc-just-a-scratch', storefrontIds: { steamApiName: 'dlc_01_just_scratch' }, segment: 'dlc', chapterId: 'the-two-colonels', name: "It's just a scratch", description: 'Complete THE TWO COLONELS Chapter without using any Medkits on Normal or higher difficulty.', isMissable: true },
  { id: 'ss-music-lover', storefrontIds: { steamApiName: 'dlc_02_music_lover' }, segment: 'dlc', chapterId: 'sams-story', name: 'Music Lover', description: "Collect all harmonica melodies in the SAM'S STORY chapter.", isMissable: true },
  { id: 'toy-seller', storefrontIds: { steamApiName: 'toy_seller' }, segment: 'base', name: 'Toy seller', description: 'Find 3 toys in New Game+ mode: teddy bear, sun and fish.', isMissable: true },
  { id: 'iron-mode', storefrontIds: { steamApiName: 'iron_man_1' }, segment: 'base', chapterId: 'endings', name: 'Iron Mode', description: 'Complete the game in Iron Mode.' },
  // Hidden Achievements (#59-#68)
  { id: 'righteous-vengeance', storefrontIds: { steamApiName: 'righteous_vengeance' }, segment: 'base', chapterId: 'yamantau', name: 'Righteous vengeance', description: 'Kill 90 cannibals.', isMissable: true },
  { id: 'duke', storefrontIds: { steamApiName: 'd1' }, segment: 'base', chapterId: 'the-volga', name: 'Duke', description: 'Duke survives.', isMissable: true },
  { id: 'alyosha', storefrontIds: { steamApiName: 'a3' }, segment: 'base', chapterId: 'the-taiga', name: 'Alyosha', description: "Alyosha doesn't get wounded.", isMissable: true },
  { id: 'your-destination', storefrontIds: { steamApiName: 'all_good' }, segment: 'base', chapterId: 'endings', name: 'Your Destination', description: 'Assume command of the Order.', isMissable: true },
  { id: 'damir', storefrontIds: { steamApiName: 'd2' }, segment: 'base', chapterId: 'the-caspian', name: 'Damir', description: 'Damir stays with crew.', isMissable: true },
  { id: 'eternal-voyage', storefrontIds: { steamApiName: 'all_bad' }, segment: 'base', chapterId: 'endings', name: 'Eternal Voyage', description: 'Save Anna by paying the ultimate price.', isMissable: true },
  { id: 'full-strength', storefrontIds: { steamApiName: 'full_band' }, segment: 'base', chapterId: 'endings', name: 'Full Strength', description: "Duke and Damir stay with the crew, Alyosha doesn't get wounded.", isMissable: true },
  { id: 'brakeman', storefrontIds: { steamApiName: 'coachman' }, segment: 'base', chapterId: 'moscow', name: 'Brakeman', description: 'Detach all train cars on the MOSCOW level.', isMissable: true },
  { id: 'ttc-dodge-master', storefrontIds: { steamApiName: 'dlc_01_dodge_master' }, segment: 'dlc', chapterId: 'the-two-colonels', name: 'Dodge master', description: "Dodge all of the Blind One's throwing attacks in THE TWO COLONELS Chapter.", isMissable: true },
  { id: 'carmaheddon', storefrontIds: { steamApiName: 'carmaheddon' }, segment: 'base', chapterId: 'the-caspian', name: 'Carmaheddon', description: 'Make 50 kills with the Bukhanka.', isMissable: true },
];

const ACHIEVEMENTS = RAW_ACHIEVEMENTS.map((a, idx) => ({
  ...a,
  index: idx + 1,
  achievementGroup: deriveAchievementGroup(a),
  locationGroup: deriveAchievementLocationGroup(a),
  ...(HIDDEN_ACHIEVEMENT_IDS.has(a.id) ? { isHidden: true } : {}),
}));

// ---------- WRITE OUTPUT ----------
mkdirSync(MAPS_DATA_DIR, { recursive: true });
writeFileSync(join(DATA_DIR, 'chapters.json'), JSON.stringify(CHAPTERS, null, 2) + '\n', 'utf8');
writeFileSync(join(DATA_DIR, 'items.json'), JSON.stringify(items, null, 2) + '\n', 'utf8');
writeFileSync(join(DATA_DIR, 'achievements.json'), JSON.stringify(ACHIEVEMENTS, null, 2) + '\n', 'utf8');

const mapsToWrite = {
  'volga.json': volgaMap,
  'yamantau.json': yamantauMap,
  'caspian.json': caspianMap,
  'taiga.json': taigaMap,
  'dead-city.json': deadCityMap,
  'vladivostok.json': vladivostokMap,
};
for (const [filename, data] of Object.entries(mapsToWrite)) {
  writeFileSync(join(MAPS_DATA_DIR, filename), JSON.stringify(data, null, 2) + '\n', 'utf8');
}

const dataIndex = `import type { Achievement, Chapter, ObtainableItem, RegionMapData } from '../types';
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
`;
writeFileSync(join(DATA_DIR, 'index.ts'), dataIndex, 'utf8');
console.log(`Generated ${items.length} aligned items (132 collectibles + 63 gear-mods) and 6 region maps.`);
