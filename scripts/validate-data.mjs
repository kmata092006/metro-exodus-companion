import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const DATA_DIR = join(ROOT, 'src', 'data');
const MAPS_DATA_DIR = join(DATA_DIR, 'maps');
const PUBLIC_DIR = join(ROOT, 'public');
const ICONS_DIR = join(PUBLIC_DIR, 'assets', 'icons');

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
const VALID_SEGMENTS = new Set(['base', 'dlc']);
const VALID_ITEM_CATS = new Set([
  'diary',
  'postcard',
  'sheet_music',
  'night_hunter_stash',
  'side_item',
  'base_weapon',
  'weapon_upgrade',
  'suit_upgrade',
]);
const VALID_GROUPS = new Set(['collectibles', 'gear-mods']);
const VALID_POI_CATS = new Set([
  'safehouse',
  'craft_bench',
  'rowboat',
  'motorboat',
  'bandit_camp',
  'mutant_nest',
  'wolf_den',
  'bonfire',
]);

const EXPECTED_ICONS = [
  'safehouse.png',
  'craft-bench.png',
  'rowboat.png',
  'motorboat.png',
  'bandit-camp.png',
  'mutant-nest.png',
  'wolf-den.png',
  'bonfire.png',
  'diary.png',
  'postcard.png',
  'sheet-music.png',
  'suit-upgrade.png',
  'weapon-upgrade.png',
  'night-vision-goggles.png',
  'guitar.png',
  'nastyas-teddy.png',
  'radiation-zone.png',
  'objective.png',
  'sauls-van.png',
  'krests-railcar.png',
];

const errors = [];
function fail(msg) {
  errors.push(msg);
}

function assertValidWebp(absPath, label) {
  if (!existsSync(absPath)) {
    fail(`Missing asset file: ${label} (${absPath})`);
    return;
  }
  const buf = readFileSync(absPath);
  if (
    buf.length < 12 ||
    buf.subarray(0, 4).toString('ascii') !== 'RIFF' ||
    buf.subarray(8, 12).toString('ascii') !== 'WEBP'
  ) {
    fail(`Invalid WebP header: ${label} (${absPath})`);
  }
}

function assertValidPng(absPath, label) {
  if (!existsSync(absPath)) {
    fail(`Missing asset file: ${label} (${absPath})`);
    return;
  }
  const buf = readFileSync(absPath);
  if (buf.length < 24 || !buf.subarray(0, 4).equals(PNG_MAGIC)) {
    fail(`Invalid PNG header: ${label} (${absPath})`);
  }
}

function scanForForbiddenStrings(dir) {
  const forbidden = [/https?:\/\//i, /fandom\.com/i, /wikia\.nocookie/i, /<nowiki>/i, /\[\[/, /<br\s*\/?>/i];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      scanForForbiddenStrings(full);
    } else if (entry.name.endsWith('.json')) {
      const txt = readFileSync(full, 'utf8');
      for (const re of forbidden) {
        if (re.test(txt)) {
          fail(`Forbidden pattern ${re} found in ${full}`);
        }
      }
    }
  }
}

scanForForbiddenStrings(DATA_DIR);

const chapters = JSON.parse(readFileSync(join(DATA_DIR, 'chapters.json'), 'utf8'));
const items = JSON.parse(readFileSync(join(DATA_DIR, 'items.json'), 'utf8'));
const achievements = JSON.parse(readFileSync(join(DATA_DIR, 'achievements.json'), 'utf8'));

// Chapters validation
const chapterById = new Map();
for (const c of chapters) {
  if (chapterById.has(c.id)) fail(`Duplicate chapter id: ${c.id}`);
  if (!VALID_SEGMENTS.has(c.segment)) fail(`Invalid chapter segment: ${c.id} -> ${c.segment}`);
  chapterById.set(c.id, c);
}

// Load all map JSONs
const mapFiles = readdirSync(MAPS_DATA_DIR).filter((f) => f.endsWith('.json')).sort();
const mapById = new Map();
const pinById = new Map();
let totalPins = 0;
let bundledPins = 0;
let totalPois = 0;

for (const f of mapFiles) {
  const m = JSON.parse(readFileSync(join(MAPS_DATA_DIR, f), 'utf8'));
  if (mapById.has(m.id)) fail(`Duplicate map id: ${m.id}`);
  if (!chapterById.has(m.chapterId)) fail(`Map ${m.id} references unknown chapterId ${m.chapterId}`);
  const expectedBounds = m.id === 'vladivostok' ? [1024, 1024] : [2048, 2048];
  if (m.bounds[0] !== expectedBounds[0] || m.bounds[1] !== expectedBounds[1]) {
    fail(`Map ${m.id} bounds ${JSON.stringify(m.bounds)} != ${JSON.stringify(expectedBounds)}`);
  }

  if (!m.imagePath.endsWith('.webp')) {
    fail(`Map ${m.id} imagePath must use .webp: ${m.imagePath}`);
  }
  assertValidWebp(join(PUBLIC_DIR, m.imagePath.replace(/^\//, '')), `map ${m.imagePath}`);

  const localPoiIds = new Set();
  for (const poi of m.pois) {
    if (localPoiIds.has(poi.id)) fail(`Duplicate poi id: ${poi.id}`);
    localPoiIds.add(poi.id);
    if (!VALID_POI_CATS.has(poi.category)) fail(`Invalid poi category: ${poi.id} -> ${poi.category}`);
    if (poi.x < 0 || poi.x > m.bounds[0] || poi.y < 0 || poi.y > m.bounds[1]) {
      fail(`POI out of bounds: ${poi.id} (${poi.x}, ${poi.y})`);
    }
    totalPois++;
  }

  for (const pin of m.pins) {
    if (pinById.has(pin.id)) fail(`Duplicate pin id: ${pin.id}`);
    pinById.set(pin.id, { pin, map: m });
    if (!VALID_ITEM_CATS.has(pin.category)) fail(`Invalid pin category: ${pin.id} -> ${pin.category}`);
    if (!Array.isArray(pin.itemIds) || pin.itemIds.length === 0) fail(`Pin has empty itemIds: ${pin.id}`);
    if (pin.itemIds.length > 1) bundledPins++;
    if (pin.x < 0 || pin.x > m.bounds[0] || pin.y < 0 || pin.y > m.bounds[1]) {
      fail(`Pin out of bounds: ${pin.id} (${pin.x}, ${pin.y})`);
    }
    totalPins++;
  }

  mapById.set(m.id, m);
}

for (const c of chapters) {
  if (c.hasMap) {
    if (!c.mapId || !mapById.has(c.mapId)) fail(`Chapter ${c.id} hasMap=true but mapId=${c.mapId} missing`);
  } else if (c.mapId) {
    fail(`Chapter ${c.id} hasMap=false but has mapId=${c.mapId}`);
  }
}

// Items validation
const itemById = new Map();
let mappedItems = 0;
let unpinnedItems = 0;
let collectiblesCount = 0;
let gearModsCount = 0;

for (const it of items) {
  if (itemById.has(it.id)) fail(`Duplicate item id: ${it.id}`);
  if (!chapterById.has(it.chapterId)) fail(`Item ${it.id} has unknown chapterId: ${it.chapterId}`);
  if (!VALID_ITEM_CATS.has(it.category)) fail(`Invalid item category: ${it.id} -> ${it.category}`);
  if (!VALID_GROUPS.has(it.checklistGroup)) fail(`Invalid checklistGroup: ${it.id} -> ${it.checklistGroup}`);
  if (it.checklistGroup === 'collectibles') collectiblesCount++;
  else gearModsCount++;
  itemById.set(it.id, it);

  if (it.pinId) {
    mappedItems++;
    const entry = pinById.get(it.pinId);
    if (!entry) {
      fail(`Item ${it.id} pinId=${it.pinId} does not exist`);
    } else {
      if (entry.map.chapterId !== it.chapterId) {
        fail(`Item ${it.id} chapterId=${it.chapterId} mismatches pin ${it.pinId} map chapterId=${entry.map.chapterId}`);
      }
      if (!entry.pin.itemIds.includes(it.id)) {
        fail(`Item ${it.id} points to pin ${it.pinId}, which does not include ${it.id} in itemIds`);
      }
    }
  } else {
    unpinnedItems++;
  }
}

if (collectiblesCount !== 132) fail(`Expected 132 collectibles, found ${collectiblesCount}`);
if (gearModsCount !== 63) fail(`Expected 63 gear-mods, found ${gearModsCount}`);
if (items.length !== 195) fail(`Expected 195 total items, found ${items.length}`);

// Reverse check: every pin.itemIds entry exists and matches chapter
for (const { pin, map } of pinById.values()) {
  for (const iid of pin.itemIds) {
    const it = itemById.get(iid);
    if (!it) {
      fail(`Pin ${pin.id} references unknown itemId ${iid}`);
    } else if (it.chapterId !== map.chapterId) {
      fail(`Pin ${pin.id} (chapter ${map.chapterId}) references item ${iid} (chapter ${it.chapterId})`);
    }
  }
}

// Achievements validation
const VALID_ACH_GROUPS = new Set(['base', 'ng_plus', 'two_colonels', 'sams_story']);
const VALID_ACH_LOCS = new Set([
  'general',
  'moscow',
  'the-volga',
  'yamantau',
  'the-caspian',
  'aurora-summer',
  'the-taiga',
  'the-dead-city',
  'ng-plus',
  'the-two-colonels',
  'sams-story',
]);
const achIds = new Set();
let baseAch = 0;
let dlcAch = 0;
let hiddenAch = 0;
let counterAch = 0;
const groupCounts = { base: 0, ng_plus: 0, two_colonels: 0, sams_story: 0 };
for (const a of achievements) {
  if (achIds.has(a.id)) fail(`Duplicate achievement id: ${a.id}`);
  achIds.add(a.id);
  if (!VALID_SEGMENTS.has(a.segment)) fail(`Invalid achievement segment: ${a.id}`);
  if (!VALID_ACH_GROUPS.has(a.achievementGroup)) fail(`Invalid achievementGroup: ${a.id} -> ${a.achievementGroup}`);
  if (!VALID_ACH_LOCS.has(a.locationGroup)) fail(`Invalid locationGroup: ${a.id} -> ${a.locationGroup}`);
  if (a.chapterId && !chapterById.has(a.chapterId)) fail(`Achievement ${a.id} has unknown chapterId: ${a.chapterId}`);
  if (a.achievementGroup in groupCounts) groupCounts[a.achievementGroup]++;
  if (a.segment === 'base') baseAch++;
  else dlcAch++;
  if (a.isHidden) hiddenAch++;
  if (typeof a.maxProgress === 'number' && a.maxProgress > 0) counterAch++;
}
if (achievements.length !== 68) fail(`Expected 68 achievements, found ${achievements.length}`);
if (hiddenAch !== 10) fail(`Expected 10 hidden achievements, found ${hiddenAch}`);
if (groupCounts.base !== 49 || groupCounts.ng_plus !== 3 || groupCounts.two_colonels !== 8 || groupCounts.sams_story !== 8) {
  fail(`Unexpected achievement group counts: ${JSON.stringify(groupCounts)}`);
}
if (counterAch !== 7) fail(`Expected 7 counter achievements (maxProgress), found ${counterAch}`);

for (const iconName of EXPECTED_ICONS) {
  assertValidPng(join(ICONS_DIR, iconName), `icon /assets/icons/${iconName}`);
}
const allIconFiles = readdirSync(ICONS_DIR).filter((f) => f.endsWith('.png'));

if (errors.length > 0) {
  console.error(`VALIDATION FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log('=== PHASE 3 DATA INTEGRITY PASSED ===');
console.log(`Chapters:     ${chapters.length} (${chapters.filter((c) => c.hasMap).length} mapped, ${chapters.filter((c) => !c.hasMap).length} linear)`);
console.log(`Items:        ${items.length} (${collectiblesCount} collectibles, ${gearModsCount} gear-mods)`);
console.log(`Pin Links:    ${mappedItems} mapped, ${unpinnedItems} unpinned/linear`);
console.log(`Map Pins:     ${totalPins} (${bundledPins} bundled multi-item pins)`);
console.log(`Map POIs:     ${totalPois} (strictly map-only)`);
console.log(`Achievements: ${achievements.length} (${baseAch} base, ${dlcAch} dlc)`);
console.log(`Map WebPs:    ${mapFiles.length} valid local WebPs`);
console.log(`Icon PNGs:    ${allIconFiles.length} valid local PNGs`);

console.log('\n--- Per-Map Breakdown ---');
for (const m of mapById.values()) {
  const chItems = items.filter((i) => i.chapterId === m.chapterId).length;
  const chPinned = items.filter((i) => i.chapterId === m.chapterId && i.pinId).length;
  console.log(`  ${m.id.padEnd(14)} bounds=${m.bounds.join('x').padEnd(9)} pins=${String(m.pins.length).padStart(2)} pois=${String(m.pois.length).padStart(2)} items=${String(chItems).padStart(2)} (${chPinned} pinned)`);
}

console.log('\n--- Item Breakdown by Category ---');
for (const cat of VALID_ITEM_CATS) {
  console.log(`  ${cat.padEnd(20)} ${items.filter((i) => i.category === cat).length}`);
}
