import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const DATA_DIR = join(ROOT, 'src', 'data');
const MAPS_DATA_DIR = join(DATA_DIR, 'maps');
const SCRATCH_RAW =
  process.argv[2] ||
  'C:\\Users\\kmata\\.gemini\\antigravity\\brain\\3c19a4e0-596b-4e4b-8652-deaacf337006\\scratch\\extracted-wiki-raw.json';

const raw = JSON.parse(readFileSync(SCRATCH_RAW, 'utf8'));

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

function getMarker(markerMap, id) {
  const mk = markerMap.get(String(id));
  if (!mk) {
    throw new Error(`Missing raw marker id=${id}`);
  }
  return mk;
}

function posOf(markerMap, id) {
  const mk = getMarker(markerMap, id);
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
  // Drop redundant "#N On the map" wiki metadata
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

const items = [];
function addItem(item) {
  items.push(item);
  return item.id;
}

// ---------- LINEAR CHAPTER ITEMS ----------
const LINEAR_ITEMS = [
  // Moscow (10 diaries + 2 postcards)
  { id: 'moscow-diary-01', chapterId: 'moscow', category: 'diary', name: 'Half-Torn Notebook', description: 'Found in the underground Metro tunnels during the opening sequence with Anna.' },
  { id: 'moscow-diary-02', chapterId: 'moscow', category: 'diary', name: 'Patient File', description: 'Inside the Order hospital room where Artyom wakes up after returning from the surface.' },
  { id: 'moscow-diary-03', chapterId: 'moscow', category: 'diary', name: 'Dusty Diary', description: 'Located in the abandoned surface building while making your way across Moscow with Anna.' },
  { id: 'moscow-diary-04', chapterId: 'moscow', category: 'diary', name: 'Shopping List', description: 'Inside an upper-floor apartment room along the early Moscow route.' },
  { id: 'moscow-diary-05', chapterId: 'moscow', category: 'diary', name: "Shura's Note", description: 'Found on a desk in the ruined building overlooking the rail yard before the Hanza ambush.' },
  { id: 'moscow-diary-06', chapterId: 'moscow', category: 'diary', name: 'Crumpled Letter', description: 'Inside the Hanza outpost control area shortly after escaping custody with Anna.' },
  { id: 'moscow-diary-07', chapterId: 'moscow', category: 'diary', name: 'Official Note', description: 'On a table inside the Hanza command building near the jamming station.' },
  { id: 'moscow-diary-08', chapterId: 'moscow', category: 'diary', name: 'Memo', description: 'Inside the Hanza depot office along the path to rescue Anna and steal the locomotive.' },
  { id: 'moscow-diary-09', chapterId: 'moscow', category: 'diary', name: 'Official Letter', description: 'Found in the radio/comms area inside the Hanza facility.' },
  { id: 'moscow-diary-10', chapterId: 'moscow', category: 'diary', name: 'Crumpled Note', description: 'Near the depot exit as you fight toward the Aurora locomotive.' },
  { id: 'moscow-postcard-01', chapterId: 'moscow', category: 'postcard', name: 'Postcard #1', description: "Pinned on a locker/wall inside the Order hospital near Artyom's quarters before departing." },
  { id: 'moscow-postcard-02', chapterId: 'moscow', category: 'postcard', name: 'Postcard #2', description: 'Pinned on the wall inside the ruined surface shack while navigating toward the rail yard.' },

  // Winter (1 diary)
  { id: 'winter-diary-01', chapterId: 'winter', category: 'diary', name: 'Survey Report', description: 'Found on a table inside the Aurora locomotive cabin during the Winter interlude.' },

  // Spring (1 diary)
  { id: 'spring-diary-01', chapterId: 'spring', category: 'diary', name: "Nastya's Letter", description: 'Resting on the table inside the Aurora passenger car during the Spring interlude.' },

  // Summer (1 diary)
  { id: 'summer-diary-01', chapterId: 'summer', category: 'diary', name: "Tokarev's Note", description: 'Placed on the workbench inside the Aurora workshop during the Summer interlude.' },

  // Autumn (1 diary)
  { id: 'autumn-diary-01', chapterId: 'autumn', category: 'diary', name: "Katya's Note", description: 'Found on the bunk/table inside the Aurora passenger car during the Autumn interlude.' },

  // The Two Colonels DLC (9 diaries, 0 postcards)
  { id: 'ttc-diary-01', chapterId: 'the-two-colonels', category: 'diary', name: "Foreman's Diary 1", description: 'Metro Tunnels: After clearing the first slime-filled hallway with the flamethrower, check the desk through the door.' },
  { id: 'ttc-diary-02', chapterId: 'the-two-colonels', category: 'diary', name: "Foreman's Diary 2", description: 'Metro Tunnels: After shutting the water valve and climbing to the first workbench, head left into the battery room and check the green locker.' },
  { id: 'ttc-diary-03', chapterId: 'the-two-colonels', category: 'diary', name: "Worker's Note", description: 'Metro Tunnels: Past the second workbench and washroom door, inspect the old console through the metal grate on the left.' },
  { id: 'ttc-diary-04', chapterId: 'the-two-colonels', category: 'diary', name: "Trader's Note", description: 'Metro Station: In the elevated train-car pub after speaking with General Vinogradov, on the shelf behind/beside the bartender.' },
  { id: 'ttc-diary-05', chapterId: 'the-two-colonels', category: 'diary', name: 'Letter', description: "Metro Station: Following the medication distribution sequence near Petrovich's home, on the market stand directly ahead." },
  { id: 'ttc-diary-06', chapterId: 'the-two-colonels', category: 'diary', name: 'Investigation Report', description: 'Metro Station: Inside the improvised civilian hospital/quarantine area, on a desk to the left near the exit.' },
  { id: 'ttc-diary-07', chapterId: 'the-two-colonels', category: 'diary', name: "Stalker's Diary 1", description: 'Novosibirsk Sat-Com Bunker: After descending the stairs following the cutscene, on the floor next to a corpse in the locker room.' },
  { id: 'ttc-diary-08', chapterId: 'the-two-colonels', category: 'diary', name: "Stalker's Diary 2", description: 'Novosibirsk Sat-Com Bunker: After restoring power, go down the hallway into the right-hand room and check the far console near three green lockers.' },
  { id: 'ttc-diary-09', chapterId: 'the-two-colonels', category: 'diary', name: "Stalker's Diary 3", description: 'Novosibirsk Sat-Com Bunker: After falling down the elevator shaft post-Blind One fight, turn around and climb the scaffolding to the vent entrance.' },
];

for (const it of LINEAR_ITEMS) addItem(it);

// ---------- VOLGA ----------
const volgaMk = getMarkerMap('volga');
const volgaPois = [];
const volgaPins = [];

const VOLGA_POI_CAT_MAP = {
  1: 'safehouse',
  3: 'bandit_camp',
  4: 'mutant_nest',
  6: 'rowboat',
};

for (const m of raw.volga.markers) {
  const poiCat = VOLGA_POI_CAT_MAP[m.categoryId];
  if (poiCat) {
    const title = cleanWikiText(m.popup?.title) || poiCat.replace(/_/g, ' ');
    const desc = cleanOptionalDesc(m.popup?.description);
    const poi = {
      id: `volga-poi-${m.id}`,
      x: roundCoord(m.position[0]),
      y: roundCoord(m.position[1]),
      category: poiCat,
      title,
    };
    if (desc) poi.description = desc;
    volgaPois.push(poi);
  }
}

// Volga Diaries (13)
const volgaDiaryIds = [85, 84, 83, 86, 50, 79, 82, 78, 54, 75, 89, 88, 87];
for (const id of volgaDiaryIds) {
  const mk = getMarker(volgaMk, id);
  const pos = posOf(volgaMk, id);
  const num = cleanWikiText(mk.popup.title).match(/#(\d+)/)?.[1] ?? String(id);
  const pinId = `volga-pin-${id}`;
  const itemId = `volga-diary-${num}`;
  const desc = `Collectible diary entry located in The Volga (Wiki pin #${num}).`;
  addItem({
    id: itemId,
    chapterId: 'the-volga',
    category: 'diary',
    name: `Diary #${num}`,
    description: desc,
    pinId,
  });
  volgaPins.push({
    id: pinId,
    ...pos,
    category: 'diary',
    title: `Diary #${num}`,
    description: desc,
    itemIds: [itemId],
  });
}

// Volga Postcards (5)
const volgaPostcardDefs = [
  { id: 69, num: 3, name: 'Postcard #3' },
  { id: 81, num: 4, name: 'Postcard #4' },
  { id: 62, num: 5, name: 'Postcard #5' },
  { id: 58, num: 6, name: 'Postcard #6' },
  {
    id: 63,
    num: 7,
    name: 'Postcard #7',
    missableNote: 'Only accessible during the final bridge mission before leaving The Volga.',
  },
];
for (const pc of volgaPostcardDefs) {
  const mk = getMarker(volgaMk, pc.id);
  const pos = posOf(volgaMk, pc.id);
  const pinId = `volga-pin-${pc.id}`;
  const itemId = `volga-postcard-${String(pc.num).padStart(2, '0')}`;
  const desc = cleanWikiText(mk.popup.description);
  const item = {
    id: itemId,
    chapterId: 'the-volga',
    category: 'postcard',
    name: pc.name,
    description: desc,
    pinId,
  };
  if (pc.missableNote) item.missableNote = pc.missableNote;
  addItem(item);
  volgaPins.push({
    id: pinId,
    ...pos,
    category: 'postcard',
    title: pc.name,
    description: desc,
    itemIds: [itemId],
  });
}

// Volga Side Items (4 items across 5 pins — Fish Trinket has 2 alternate NG+ spawn pins)
const volgaSideSingleDefs = [
  {
    id: 11,
    itemId: 'volga-side-nastyas-teddy',
    name: "Nastya's Teddy",
    description: cleanWikiText(getMarker(volgaMk, 11).popup.description),
    missableNote: 'Required alongside the Guitar for the Friend of the Crew achievement.',
  },
  {
    id: 17,
    itemId: 'volga-side-guitar',
    name: 'Guitar',
    description: cleanWikiText(getMarker(volgaMk, 17).popup.description),
    missableNote: "Required alongside Nastya's Teddy for the Friend of the Crew achievement.",
  },
  {
    id: 92,
    itemId: 'volga-side-tsar-fish-key',
    name: 'Tsar-Fish Room Key',
    description: 'Rescue the prisoners here to receive the key unlocking the room containing the Night Vision Goggles.',
  },
];
for (const s of volgaSideSingleDefs) {
  const pos = posOf(volgaMk, s.id);
  const pinId = `volga-pin-${s.id}`;
  const item = {
    id: s.itemId,
    chapterId: 'the-volga',
    category: 'side_item',
    name: s.name,
    description: s.description,
    pinId,
  };
  if (s.missableNote) item.missableNote = s.missableNote;
  addItem(item);
  volgaPins.push({
    id: pinId,
    ...pos,
    category: 'side_item',
    title: s.name,
    description: s.description,
    itemIds: [s.itemId],
  });
}

// Fish Trinket (2 pins referencing 1 item)
addItem({
  id: 'volga-side-fish-trinket',
  chapterId: 'the-volga',
  category: 'side_item',
  name: 'Fish Trinket (NG+ Toy)',
  description: 'Hidden New Game+ toy trinket. Can spawn either in the bar near the poker table or under the train rail in a radioactive zone.',
  missableNote: 'New Game+ only — required for the Toy Seller achievement. Check both marked spawn locations on the map.',
  pinId: 'volga-pin-102',
});
volgaPins.push({
  id: 'volga-pin-102',
  ...posOf(volgaMk, 102),
  category: 'side_item',
  title: 'Fish Trinket (Spawn A — Bar)',
  description: 'In the bar where a fight broke out over a poker table, on the left side of the doorway before entering the second room.',
  itemIds: ['volga-side-fish-trinket'],
});
volgaPins.push({
  id: 'volga-pin-103',
  ...posOf(volgaMk, 103),
  category: 'side_item',
  title: 'Fish Trinket (Spawn B — Rail)',
  description: 'Alternate spawn location under the train rail inside a radioactive zone with skeletons outside.',
  itemIds: ['volga-side-fish-trinket'],
});

// Volga Suit Upgrades (8)
const volgaSuitDefs = [
  { id: 39, slug: 'reinforced-helmet', name: 'Reinforced Helmet', desc: 'Reduces incoming headshot and melee damage in combat.' },
  { id: 40, slug: 'metal-detector', name: 'Metal Detector', desc: cleanWikiText(getMarker(volgaMk, 40).popup.description) },
  { id: 41, slug: 'ammo-pouches', name: 'Ammo Pouches', desc: cleanWikiText(getMarker(volgaMk, 41).popup.description) },
  { id: 42, slug: 'throwing-harness', name: 'Throwing Weapons Harness', desc: cleanWikiText(getMarker(volgaMk, 42).popup.description) },
  { id: 43, slug: 'extended-filter', name: 'Extended Filter', desc: cleanWikiText(getMarker(volgaMk, 43).popup.description) },
  { id: 45, slug: 'night-vision-goggles', name: 'Night Vision Goggles', desc: 'Can be accessed early using the Tsar-Fish Room Key from the rescued prisoners, or during the railcar mission after the Tsar-Fish encounter.' },
  { id: 65, slug: 'compass', name: 'Compass', desc: cleanWikiText(getMarker(volgaMk, 65).popup.description) },
  { id: 72, slug: 'battery-charge-controller', name: 'Battery Charge Controller', desc: cleanWikiText(getMarker(volgaMk, 72).popup.description) },
];
for (const su of volgaSuitDefs) {
  const pos = posOf(volgaMk, su.id);
  const pinId = `volga-pin-${su.id}`;
  const itemId = `volga-suit-${su.slug}`;
  addItem({
    id: itemId,
    chapterId: 'the-volga',
    category: 'suit_upgrade',
    name: su.name,
    description: su.desc,
    pinId,
  });
  volgaPins.push({
    id: pinId,
    ...pos,
    category: 'suit_upgrade',
    title: `${su.name} Upgrade`,
    description: su.desc,
    itemIds: [itemId],
  });
}

// Volga Weapon Upgrades (10 pins -> 12 items, 2 bundled)
const volgaWeaponPinDefs = [
  {
    id: 91,
    title: 'Kalash Upgrade',
    description: 'Kalash attachment pickup marked on the central-west island.',
    items: [
      { id: 'volga-mod-kalash-island', name: 'Kalash Attachment Pickup', weapon: 'Kalash', description: 'Kalash attachment pickup located on the central-west island.' },
    ],
  },
  {
    id: 93,
    title: 'Kalash Ruined Building Outpost',
    description: 'Climb the ramps and shipping crates up the ruined concrete beams to reach a ladder leading to an outpost containing Kalash attachments.',
    items: [
      { id: 'volga-mod-kalash-heavy-stock', name: 'Kalash Heavy Stock', weapon: 'Kalash', description: 'Heavy stock found at the ruined building outpost up the beams and ladder.' },
      { id: 'volga-mod-kalash-long-barrel', name: 'Kalash Long Barrel & Compensator', weapon: 'Kalash', description: 'Long barrel with compensator boosting damage and accuracy at the ruined building outpost.' },
    ],
  },
  {
    id: 94,
    title: 'Kalash Suppressor & Sniper Scope',
    description: 'Inside the safehouse, pick up the Kalash suppressor barrel and an additional sniper scope.',
    items: [
      { id: 'volga-mod-kalash-suppressor', name: 'Kalash Suppressor Barrel', weapon: 'Kalash', description: 'Suppressor barrel found inside the eastern safehouse.' },
      { id: 'volga-mod-kalash-sniper-scope', name: 'Sniper Scope (Safehouse)', weapon: 'Kalash', description: 'High-zoom sniper scope found alongside the Kalash suppressor inside the safehouse.' },
    ],
  },
  {
    id: 95,
    title: 'Scope 4x Upgrade',
    description: '4x variable zoom scope. Compatible with Helsing, Kalash, and Revolver.',
    items: [
      { id: 'volga-mod-scope-4x', name: 'Scope 4x', weapon: 'Kalash', description: '4x variable zoom scope. Compatible with Helsing, Kalash, and Revolver.' },
    ],
  },
  {
    id: 96,
    title: 'Standard Stock Upgrade',
    description: 'Basic grip and wooden stock improving comfort and stability. Compatible with Bastard and Revolver.',
    items: [
      { id: 'volga-mod-standard-stock', name: 'Standard Stock', weapon: 'Revolver', description: 'Basic grip and wooden stock. Compatible with Bastard and Revolver.' },
    ],
  },
  {
    id: 97,
    title: 'Standard Stock and Grip Upgrade',
    description: 'Wooden stock and grip. Compatible with Bulldog, Kalash, and Shambler.',
    items: [
      { id: 'volga-mod-stock-and-grip', name: 'Standard Stock and Grip', weapon: 'Kalash', description: 'Wooden stock and grip. Compatible with Bulldog, Kalash, and Shambler.' },
    ],
  },
  {
    id: 98,
    title: 'Short Barrel and Suppressor Upgrade',
    description: 'Compact suppressed barrel for close-quarters stealth. Compatible with Bulldog and Kalash.',
    items: [
      { id: 'volga-mod-short-barrel-suppressor', name: 'Short Barrel and Suppressor', weapon: 'Kalash', description: 'Compact barrel with suppressor. Compatible with Bulldog and Kalash.' },
    ],
  },
  {
    id: 99,
    title: 'Reflex Sight Upgrade (West Depot)',
    description: 'Pre-war reflex sight for close and medium range. Compatible with all primary weapons.',
    items: [
      { id: 'volga-mod-reflex-west', name: 'Reflex Sight (West Depot)', weapon: 'Kalash', description: 'Pre-war reflex sight compatible with Ashot, Bastard, Bulldog, Helsing, Kalash, Revolver, Sammy, Stallion, Tikhar, Shambler, and Valve.' },
    ],
  },
  {
    id: 100,
    title: 'Double Barrels Upgrade',
    description: 'Allows chambering two shells for salvo or sequential fire. Compatible with Ashot.',
    items: [
      { id: 'volga-mod-ashot-double-barrels', name: 'Double Barrels', weapon: 'Ashot', description: 'Allows chambering two shells on the Ashot shotgun.' },
    ],
  },
  {
    id: 101,
    title: 'Reflex Sight Upgrade (Southwest)',
    description: 'Pre-war reflex sight for close and medium range. Compatible with all primary weapons.',
    items: [
      { id: 'volga-mod-reflex-sw', name: 'Reflex Sight (Southwest)', weapon: 'Ashot', description: 'Pre-war reflex sight compatible with Ashot, Bastard, Bulldog, Helsing, Kalash, Revolver, Sammy, Stallion, Tikhar, Shambler, and Valve.' },
    ],
  },
];
for (const wp of volgaWeaponPinDefs) {
  const pos = posOf(volgaMk, wp.id);
  const pinId = `volga-pin-${wp.id}`;
  for (const it of wp.items) {
    addItem({
      id: it.id,
      chapterId: 'the-volga',
      category: 'weapon_upgrade',
      name: it.name,
      weapon: it.weapon,
      description: it.description,
      pinId,
    });
  }
  volgaPins.push({
    id: pinId,
    ...pos,
    category: 'weapon_upgrade',
    title: wp.title,
    description: wp.description,
    itemIds: wp.items.map((x) => x.id),
  });
}

const volgaMap = {
  id: 'the-volga',
  chapterId: 'the-volga',
  name: 'The Volga',
  segment: 'base',
  bounds: [2048, 2048],
  imagePath: '/assets/maps/volga.png',
  pins: volgaPins,
  pois: volgaPois,
};

// ---------- YAMANTAU ----------
const yamantauMk = getMarkerMap('yamantau');
const yamantauDiary1Pos = posOf(yamantauMk, 1);

const yamantauPins = [];
const yamantauEntries = [
  {
    pinId: 'yamantau-pin-diary-01',
    ...yamantauDiary1Pos,
    category: 'diary',
    title: 'Diary Page #1',
    description: 'After meeting the "government" and riding the spiral elevator up, on a table with other papers beside the phone.',
    items: [
      {
        id: 'yamantau-diary-01',
        name: 'Diary Page #1',
        description: 'After meeting the "government" and riding the spiral elevator up, walk through the metal detector and check the table on the left beside a phone.',
      },
    ],
  },
  {
    pinId: 'yamantau-pin-postcard-09',
    x: 955,
    y: 1695,
    category: 'postcard',
    title: 'Postcard #9',
    description: 'Frozen morgue area: squeeze past the shelves, turn on the wall light switch, crawl into the target-practice room, and grab the postcard off the wall ahead. (Estimated map coordinate)',
    items: [
      {
        id: 'yamantau-postcard-09',
        name: 'Postcard #9',
        description: 'In the frozen morgue target-practice room past the shelves and crawlspace, pinned to the wall ahead.',
      },
    ],
  },
  {
    pinId: 'yamantau-pin-diary-02',
    x: 1015,
    y: 1715,
    category: 'diary',
    title: 'Diary Page #2',
    description: 'In the same frozen morgue target-practice room as Postcard #9, sitting on a crate to the left. (Estimated map coordinate)',
    items: [
      {
        id: 'yamantau-diary-02',
        name: 'Diary Page #2',
        description: 'On a crate to the left inside the small frozen morgue target-practice room.',
        missableNote: 'Flip the control panel light switch on the wall outside the crawlspace first; Diary Page #2 may not spawn unless the lights are turned on.',
      },
    ],
  },
  {
    pinId: 'yamantau-pin-armory-kalash',
    x: 1085,
    y: 1710,
    category: 'weapon_upgrade',
    title: 'Armory Kalash & Attachments',
    description: 'Weapon storage room immediately past the freezer meat lockers: Kalash on a table equipped with suppressed barrel and NV scope. (Estimated map coordinate)',
    items: [
      {
        id: 'yamantau-mod-kalash-short-suppressor',
        name: 'Kalash Short Barrel & Suppressor (Armory)',
        weapon: 'Kalash',
        description: 'Fitted on the Kalash found on the table inside the bunker weapon storage room past the meat lockers.',
      },
      {
        id: 'yamantau-mod-kalash-nv-scope',
        name: 'Kalash Night Vision Scope (Armory)',
        weapon: 'Kalash',
        description: 'Fitted on the Kalash found on the table inside the bunker weapon storage room past the meat lockers.',
      },
    ],
  },
  {
    pinId: 'yamantau-pin-diary-03',
    x: 955,
    y: 1775,
    category: 'diary',
    title: 'Diary Page #3',
    description: 'After crawling through the air duct into the corridor with flashing red lights, climb the boxes on the right to find the note beside a candle. (Estimated map coordinate)',
    items: [
      {
        id: 'yamantau-diary-03',
        name: 'Diary Page #3',
        description: 'Follow the flashing red-light corridor past the air duct, climb the boxes on the right, and collect the note next to a candle.',
      },
    ],
  },
  {
    pinId: 'yamantau-pin-gatling',
    x: 1035,
    y: 1785,
    category: 'weapon_upgrade',
    title: 'Gatling Heavy Gun',
    description: 'Heavy rotary gun dropped by the armored cannibal mini-gunner before the cell block. (Estimated map coordinate)',
    items: [
      {
        id: 'yamantau-mod-gatling-heavy',
        name: 'Gatling Heavy Gun',
        weapon: 'Gatling',
        description: 'Notable heavy weapon pickup dropped during the firefight with the armored cannibal gunner before the cell block.',
      },
    ],
  },
  {
    pinId: 'yamantau-pin-diary-04',
    x: 1100,
    y: 1780,
    category: 'diary',
    title: "Officer's Diary 1",
    description: 'Inside the middle holding cell on the right side of the cell block marked with an orange skull sign. (Estimated map coordinate)',
    items: [
      {
        id: 'yamantau-diary-04',
        name: "Officer's Diary 1",
        description: 'After defeating the Gatling gunner and entering the cell block, check the middle holding cell on the right marked with an orange skull.',
      },
    ],
  },
  {
    pinId: 'yamantau-pin-postcard-08',
    x: 965,
    y: 1845,
    category: 'postcard',
    title: 'Postcard #8',
    description: 'Pinned to the wall immediately left of the double doors right after rescuing Anna. (Estimated map coordinate)',
    items: [
      {
        id: 'yamantau-postcard-08',
        name: 'Postcard #8',
        description: 'Immediately after rescuing Anna, check the wall on the left side of the double doors leading onward.',
      },
    ],
  },
  {
    pinId: 'yamantau-pin-diary-05',
    x: 1035,
    y: 1855,
    category: 'diary',
    title: "Officer's Diary 2",
    description: 'Through the double doors after rescuing Anna, on a crate/table left of the next elevator. (Estimated map coordinate)',
    items: [
      {
        id: 'yamantau-diary-05',
        name: "Officer's Diary 2",
        description: 'Past the double doors after rescuing Anna, lying on a box/table just to the left of the next elevator.',
      },
    ],
  },
  {
    pinId: 'yamantau-pin-diary-06',
    x: 1105,
    y: 1845,
    category: 'diary',
    title: "Officer's Diary 3",
    description: 'Found during the escape sequence with the crew near the end of the bunker level. (Estimated map coordinate)',
    items: [
      {
        id: 'yamantau-diary-06',
        name: "Officer's Diary 3",
        description: 'Collected near the end of Yamantau during the escape sequence with the Aurora crew.',
      },
    ],
  },
];

for (const e of yamantauEntries) {
  for (const it of e.items) {
    const obj = {
      id: it.id,
      chapterId: 'yamantau',
      category: e.category,
      name: it.name,
      description: it.description,
      pinId: e.pinId,
    };
    if (it.weapon) obj.weapon = it.weapon;
    if (it.missableNote) obj.missableNote = it.missableNote;
    addItem(obj);
  }
  yamantauPins.push({
    id: e.pinId,
    x: e.x,
    y: e.y,
    category: e.category,
    title: e.title,
    description: e.description,
    itemIds: e.items.map((x) => x.id),
  });
}

const yamantauMap = {
  id: 'yamantau',
  chapterId: 'yamantau',
  name: 'Yamantau',
  segment: 'base',
  bounds: [2048, 2048],
  imagePath: '/assets/maps/yamantau.png',
  pins: yamantauPins,
  pois: [],
};

// ---------- CASPIAN ----------
const caspianMk = getMarkerMap('caspian');
const caspianPois = [];
const caspianPins = [];

const CASPIAN_POI_CAT_MAP = {
  1: 'mutant_nest',
  3: 'safehouse',
  5: 'bandit_camp',
};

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
    const poi = {
      id: `caspian-poi-${m.id}`,
      x: roundCoord(m.position[0]),
      y: roundCoord(m.position[1]),
      category: poiCat,
      title,
    };
    if (desc) poi.description = desc;
    caspianPois.push(poi);
  }
}

// Caspian Diaries (12: #32-#43; fix id=76 blank title -> Diary #36)
const caspianDiaryDefs = [
  { id: 50, num: 32 },
  { id: 51, num: 33 },
  { id: 78, num: 34 },
  { id: 75, num: 35, desc: 'Located underground inside the lighthouse cave complex.' },
  { id: 76, num: 36, desc: 'Located underground inside the lighthouse cave complex.' },
  { id: 77, num: 37, desc: 'Located underground inside the lighthouse cave complex.' },
  { id: 59, num: 38 },
  { id: 80, num: 39 },
  { id: 54, num: 40 },
  { id: 81, num: 41 },
  { id: 63, num: 42 },
  { id: 61, num: 43 },
];
for (const d of caspianDiaryDefs) {
  const pos = posOf(caspianMk, d.id);
  const pinId = `caspian-pin-${d.id}`;
  const itemId = `caspian-diary-${d.num}`;
  const desc = d.desc ?? `Collectible diary entry located in The Caspian (Wiki pin #${d.num}).`;
  addItem({
    id: itemId,
    chapterId: 'the-caspian',
    category: 'diary',
    name: `Diary #${d.num}`,
    description: desc,
    pinId,
  });
  caspianPins.push({
    id: pinId,
    ...pos,
    category: 'diary',
    title: `Diary #${d.num}`,
    description: desc,
    itemIds: [itemId],
  });
}

// Caspian Postcards (5: #10-#14)
const caspianPostcardDefs = [
  { id: 48, num: 10 },
  { id: 58, num: 11, desc: "In the Lighthouse: As soon as you walk in, check to your right on the wooden window frame." },
  { id: 62, num: 12 },
  { id: 82, num: 13 },
  { id: 41, num: 14 },
];
for (const pc of caspianPostcardDefs) {
  const pos = posOf(caspianMk, pc.id);
  const pinId = `caspian-pin-${pc.id}`;
  const itemId = `caspian-postcard-${pc.num}`;
  const desc = pc.desc ?? `Collectible postcard #${pc.num} located in The Caspian.`;
  addItem({
    id: itemId,
    chapterId: 'the-caspian',
    category: 'postcard',
    name: `Postcard #${pc.num}`,
    description: desc,
    pinId,
  });
  caspianPins.push({
    id: pinId,
    ...pos,
    category: 'postcard',
    title: `Postcard #${pc.num}`,
    description: desc,
    itemIds: [itemId],
  });
}

// Caspian Suit Upgrades (5)
const caspianSuitDefs = [
  { id: 24, slug: 'nvd-amplifier', name: 'NVD Amplifier', desc: 'Enhances Night Vision Goggles clarity and range.' },
  { id: 27, slug: 'consumables-carrier', name: 'Consumables Carrier', desc: 'Increases carrying capacity for crafting consumables and medkits.' },
  { id: 52, slug: 'motion-sensor', name: 'Motion Sensor', desc: 'Bracer upgrade highlighting nearby moving enemies on the detector.' },
  { id: 55, slug: 'armored-glass', name: 'Armored Glass', desc: 'Reinforces gas mask visor against cracking in combat.' },
  { id: 79, slug: 'extra-bright-flashlight', name: 'Extra Bright Flashlight', desc: 'Upgrades headlamp brightness for dark tunnels and spider nests.' },
];
for (const su of caspianSuitDefs) {
  const pos = posOf(caspianMk, su.id);
  const pinId = `caspian-pin-${su.id}`;
  const itemId = `caspian-suit-${su.slug}`;
  addItem({
    id: itemId,
    chapterId: 'the-caspian',
    category: 'suit_upgrade',
    name: su.name,
    description: su.desc,
    pinId,
  });
  caspianPins.push({
    id: pinId,
    ...pos,
    category: 'suit_upgrade',
    title: `${su.name} Upgrade`,
    description: su.desc,
    itemIds: [itemId],
  });
}

// Caspian Weapon Upgrades (4 pins -> 9 items, 2 bundled)
const caspianWeaponPinDefs = [
  {
    id: 84,
    title: 'Shipwreck Weapons & Attachments',
    description: 'Enter the shipwreck on the right, head up and toward the back to find the Gatling gun, a note, and Bastard SMG attachments.',
    items: [
      { id: 'caspian-mod-gatling-shipwreck', name: 'Gatling Gun (Shipwreck)', weapon: 'Gatling', description: 'Heavy Gatling pickup inside the upper rear section of the shipwreck.' },
      { id: 'caspian-mod-bastard-shipwreck', name: 'Bastard SMG Attachments (Shipwreck)', weapon: 'Bastard', description: 'Attachments fitted to the Bastard SMG found near the note inside the shipwreck.' },
    ],
  },
  {
    id: 85,
    title: 'Outpost Arsenal Cache',
    description: 'Green laser on a Revolver inside the small shack to the right of the main building, plus an upgraded Kalash, Gatling gun, Shambler upgrade, and thermal NVG scope.',
    items: [
      { id: 'caspian-mod-revolver-green-laser', name: 'Green Laser Sight', weapon: 'Revolver', description: 'Found on a Revolver inside the small shack to the right of the main outpost building.' },
      { id: 'caspian-mod-kalash-outpost', name: 'Upgraded Kalash Attachments', weapon: 'Kalash', description: 'Upgraded Kalash attachment pickup at the eastern outpost.' },
      { id: 'caspian-mod-gatling-outpost', name: 'Gatling Gun (Outpost)', weapon: 'Gatling', description: 'Gatling pickup located at the eastern outpost.' },
      { id: 'caspian-mod-shambler-outpost', name: 'Shambler Upgrade', weapon: 'Shambler', description: 'Attachment upgrade for the Shambler shotgun found at the eastern outpost.' },
      { id: 'caspian-mod-thermal-nvg-scope', name: 'Thermal / NVG Scope', weapon: 'Kalash', description: 'Thermal night-vision scope found at the eastern outpost.' },
    ],
  },
  {
    id: 86,
    title: 'Shambler 10-Round Magazine',
    description: 'Inside a van parked off the side of the road beneath the oil pipe platform.',
    items: [
      { id: 'caspian-mod-shambler-10-round', name: 'Shambler 10-Round Magazine', weapon: 'Shambler', description: 'Extended 10-round drum/box magazine inside the van beneath the oil pipe platform.' },
    ],
  },
  {
    id: 87,
    title: 'Valve Marksman Rifle',
    description: 'On the top right of the platform — walk to the end of the platform and turn right to find the Valve on a crate beside the campfire.',
    items: [
      { id: 'caspian-mod-valve-platform', name: 'Valve Marksman Rifle', weapon: 'Valve', description: 'Marksman rifle pickup on a crate next to the campfire at the top right of the platform.' },
    ],
  },
];
for (const wp of caspianWeaponPinDefs) {
  const pos = posOf(caspianMk, wp.id);
  const pinId = `caspian-pin-${wp.id}`;
  for (const it of wp.items) {
    addItem({
      id: it.id,
      chapterId: 'the-caspian',
      category: 'weapon_upgrade',
      name: it.name,
      weapon: it.weapon,
      description: it.description,
      pinId,
    });
  }
  caspianPins.push({
    id: pinId,
    ...pos,
    category: 'weapon_upgrade',
    title: wp.title,
    description: wp.description,
    itemIds: wp.items.map((x) => x.id),
  });
}

const caspianMap = {
  id: 'the-caspian',
  chapterId: 'the-caspian',
  name: 'The Caspian',
  segment: 'base',
  bounds: [2048, 2048],
  imagePath: '/assets/maps/caspian.png',
  pins: caspianPins,
  pois: caspianPois,
};

// ---------- TAIGA ----------
const taigaMk = getMarkerMap('taiga');
const taigaPois = [];
const taigaPins = [];

const TAIGA_POI_CAT_MAP = {
  1: 'bonfire',
  2: 'bandit_camp',
  4: 'wolf_den',
  7: 'craft_bench',
  8: 'rowboat',
};

for (const m of raw.taiga.markers) {
  const poiCat = TAIGA_POI_CAT_MAP[m.categoryId];
  if (poiCat) {
    let title = cleanWikiText(m.popup?.title) || poiCat.replace(/_/g, ' ');
    if (title === 'Children of the Forest camp') title = 'Children of the Forest Camp';
    taigaPois.push({
      id: `taiga-poi-${m.id}`,
      x: roundCoord(m.position[0]),
      y: roundCoord(m.position[1]),
      category: poiCat,
      title,
    });
  }
}

// Taiga Diaries (18: #45-#62)
for (const m of raw.taiga.markers) {
  if (String(m.categoryId) === '3') {
    const num = cleanWikiText(m.popup.title).match(/(\d+)/)?.[1] ?? String(m.id);
    const pinId = `taiga-pin-${m.id}`;
    const itemId = `taiga-diary-${num}`;
    const desc = `Collectible diary entry located in The Taiga (Wiki pin #${num}).`;
    addItem({
      id: itemId,
      chapterId: 'the-taiga',
      category: 'diary',
      name: `Diary #${num}`,
      description: desc,
      pinId,
    });
    taigaPins.push({
      id: pinId,
      x: roundCoord(m.position[0]),
      y: roundCoord(m.position[1]),
      category: 'diary',
      title: `Diary #${num}`,
      description: desc,
      itemIds: [itemId],
    });
  }
}

// Taiga Postcards (5: #15-#19)
for (const m of raw.taiga.markers) {
  if (String(m.categoryId) === '5') {
    const num = cleanWikiText(m.popup.title).match(/(\d+)/)?.[1] ?? String(m.id);
    const pinId = `taiga-pin-${m.id}`;
    const itemId = `taiga-postcard-${num}`;
    const desc = `Collectible postcard #${num} located in The Taiga.`;
    addItem({
      id: itemId,
      chapterId: 'the-taiga',
      category: 'postcard',
      name: `Postcard #${num}`,
      description: desc,
      pinId,
    });
    taigaPins.push({
      id: pinId,
      x: roundCoord(m.position[0]),
      y: roundCoord(m.position[1]),
      category: 'postcard',
      title: `Postcard #${num}`,
      description: desc,
      itemIds: [itemId],
    });
  }
}

// Taiga Suit Upgrade (NVG)
{
  const mk = getMarker(taigaMk, 29);
  const pos = posOf(taigaMk, 29);
  const desc = cleanWikiText(mk.popup.description);
  addItem({
    id: 'taiga-suit-nvg',
    chapterId: 'the-taiga',
    category: 'suit_upgrade',
    name: 'Night Vision Goggles',
    description: desc,
    pinId: 'taiga-pin-29',
  });
  taigaPins.push({
    id: 'taiga-pin-29',
    ...pos,
    category: 'suit_upgrade',
    title: 'Night Vision Goggles',
    description: desc,
    itemIds: ['taiga-suit-nvg'],
  });
}

// Taiga Notable Weapon & Helsing Crossbow Upgrades (5 estimated pins -> 6 items, 1 bundled)
const taigaWeaponPinDefs = [
  {
    pinId: 'taiga-pin-helsing-base',
    x: 295,
    y: 135,
    title: 'Helsing Crossbow',
    description: 'Strapped to the back of the statue outdoors right at the start of The Taiga after the railcar crash. (Estimated map coordinate)',
    items: [
      {
        id: 'taiga-mod-helsing-crossbow',
        name: 'Helsing Crossbow',
        weapon: 'Helsing',
        description: 'Strapped to the back of the statue outdoors right at the start of The Taiga after the railcar crash.',
      },
    ],
  },
  {
    pinId: 'taiga-pin-helsing-heavy-stock',
    x: 485,
    y: 225,
    title: 'Helsing Heavy Stock & Forend',
    description: 'Scavenged in the Pioneer camp shed/workshop area near the school. (Estimated map coordinate)',
    items: [
      {
        id: 'taiga-mod-helsing-heavy-stock',
        name: 'Helsing Heavy Stock & Forend',
        weapon: 'Helsing',
        description: 'Scavenged in the Pioneer camp shed/workshop area near the school.',
      },
    ],
  },
  {
    pinId: 'taiga-pin-helsing-8bolt-mag',
    x: 640,
    y: 745,
    title: 'Helsing 8-Bolt Magazine',
    description: 'High-capacity 8-bolt magazine found on a stashed Helsing along the Pioneer outpost / cemetery approach. (Estimated map coordinate)',
    items: [
      {
        id: 'taiga-mod-helsing-8bolt-mag',
        name: 'Helsing 8-Bolt Magazine',
        weapon: 'Helsing',
        description: 'High-capacity 8-bolt magazine found on a stashed Helsing along the Pioneer outpost / cemetery approach.',
      },
    ],
  },
  {
    pinId: 'taiga-pin-helsing-twin-bow',
    x: 755,
    y: 1160,
    title: 'Helsing Twin Bow System',
    description: 'Pulley twin-bow mechanism found north of the pirate swamp camp in an elevated shack reached via zipline (or near the swamp gazebo). (Estimated map coordinate)',
    items: [
      {
        id: 'taiga-mod-helsing-twin-bow',
        name: 'Helsing Twin Bow System',
        weapon: 'Helsing',
        description: 'Pulley twin-bow mechanism found north of the pirate swamp camp in an elevated shack reached via zipline (or near the swamp gazebo).',
      },
    ],
  },
  {
    pinId: 'taiga-pin-pirate-watchtower',
    x: 785,
    y: 1525,
    title: 'Pirate Watchtower Rifle Cache',
    description: 'Pirate watchtower overlooking the forest approach holding upgraded Valve and Kalash attachments. (Estimated map coordinate)',
    items: [
      {
        id: 'taiga-mod-valve-watchtower',
        name: 'Valve High-Zoom Scope & Heavy Stock',
        weapon: 'Valve',
        description: 'High-zoom optic and heavy stock stripped from the Valve rifle in the pirate watchtower.',
      },
      {
        id: 'taiga-mod-kalash-watchtower',
        name: 'Kalash Extended Magazine & Compensator',
        weapon: 'Kalash',
        description: 'Extended magazine and barrel compensator stripped from the Kalash in the pirate watchtower.',
      },
    ],
  },
];

for (const wp of taigaWeaponPinDefs) {
  for (const it of wp.items) {
    addItem({
      id: it.id,
      chapterId: 'the-taiga',
      category: 'weapon_upgrade',
      name: it.name,
      weapon: it.weapon,
      description: it.description,
      pinId: wp.pinId,
    });
  }
  taigaPins.push({
    id: wp.pinId,
    x: wp.x,
    y: wp.y,
    category: 'weapon_upgrade',
    title: wp.title,
    description: wp.description,
    itemIds: wp.items.map((x) => x.id),
  });
}

const taigaMap = {
  id: 'the-taiga',
  chapterId: 'the-taiga',
  name: 'The Taiga',
  segment: 'base',
  bounds: [2048, 2048],
  imagePath: '/assets/maps/taiga.png',
  pins: taigaPins,
  pois: taigaPois,
};

// ---------- DEAD CITY ----------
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

// Fix duplicate Postcard 21: id=2 is Postcard #20, id=6 is Postcard #21
const deadCityPostcardDefs = [
  {
    id: 2,
    itemId: 'dead-city-postcard-20',
    name: 'Postcard #20',
    desc: 'Early in the metro tunnels after the first Nosalis fight, pinned inside the side room next to a blue locker. (Fixed from wiki duplicate "Postcard 21".)',
  },
  {
    id: 6,
    itemId: 'dead-city-postcard-21',
    name: 'Postcard #21',
    desc: "Inside Kirill's safe-room hideout, pinned on the support pillar near the sniper rifle table.",
  },
];
for (const pc of deadCityPostcardDefs) {
  const pos = posOf(deadCityMk, pc.id);
  const pinId = `dead-city-pin-${pc.id}`;
  addItem({
    id: pc.itemId,
    chapterId: 'the-dead-city',
    category: 'postcard',
    name: pc.name,
    description: pc.desc,
    pinId,
  });
  deadCityPins.push({
    id: pinId,
    ...pos,
    category: 'postcard',
    title: pc.name,
    description: pc.desc,
    itemIds: [pc.itemId],
  });
}

// Dead City Diaries (8 total — 6 from wiki map + 2 missing Institute diaries for all 71 base-game diaries)
const deadCityDiaryDefs = [
  { id: 3, slug: 'radio-transcript', name: 'Radio Transcript' },
  { id: 4, slug: 'weathered-report', name: 'Weathered Report' },
  { id: 5, slug: 'orders', name: 'Orders' },
  { id: 7, slug: 'notebook', name: 'Notebook' },
  { id: 8, slug: 'worn-out-diary', name: 'Worn-Out Diary' },
  { id: 10, slug: 'browned-note', name: 'Browned Note' },
];
for (const d of deadCityDiaryDefs) {
  const pos = posOf(deadCityMk, d.id);
  const pinId = `dead-city-pin-${d.id}`;
  const itemId = `dead-city-diary-${d.slug}`;
  const desc = `Collectible diary entry "${d.name}" found in The Dead City.`;
  addItem({
    id: itemId,
    chapterId: 'the-dead-city',
    category: 'diary',
    name: d.name,
    description: desc,
    pinId,
  });
  deadCityPins.push({
    id: pinId,
    ...pos,
    category: 'diary',
    title: d.name,
    description: desc,
    itemIds: [itemId],
  });
}

// Dead City missing Research Institute diaries (#70 & #71 in base-game count; estimated coordinates)
const deadCityExtraDiaries = [
  {
    pinId: 'dead-city-pin-dusty-notebook',
    itemId: 'dead-city-diary-dusty-notebook',
    x: 1340,
    y: 1225,
    name: 'Dusty Notebook',
    description: 'After the war hallucination, drop into the icy courtyard near the crashed tank, turn left into the dead-end passage, and check the body buried in the snow. (Estimated map coordinate)',
  },
  {
    pinId: 'dead-city-pin-shopping-list',
    itemId: 'dead-city-diary-shopping-list',
    x: 1380,
    y: 1310,
    name: 'Shopping List',
    description: "Right after putting Anna's gas mask on during the hallucination, drop into the Institute building, head downstairs, and pass through the turquoise door to find it on a surgical table. (Estimated map coordinate)",
  },
];
for (const d of deadCityExtraDiaries) {
  addItem({
    id: d.itemId,
    chapterId: 'the-dead-city',
    category: 'diary',
    name: d.name,
    description: d.description.replace(' (Estimated map coordinate)', ''),
    pinId: d.pinId,
  });
  deadCityPins.push({
    id: d.pinId,
    x: d.x,
    y: d.y,
    category: 'diary',
    title: d.name,
    description: d.description,
    itemIds: [d.itemId],
  });
}

const deadCityMap = {
  id: 'the-dead-city',
  chapterId: 'the-dead-city',
  name: 'The Dead City',
  segment: 'base',
  bounds: [2048, 2048],
  imagePath: '/assets/maps/dead-city.png',
  pins: deadCityPins,
  pois: deadCityPois,
};

// ---------- VLADIVOSTOK (SAM'S STORY DLC) ----------
const vladMk = getMarkerMap('vladivostok');
const vladPois = [];
const vladPins = [];

for (const m of raw.vladivostok.markers) {
  if (String(m.categoryId) === '1') {
    vladPois.push({
      id: `vladivostok-poi-${m.id}`,
      x: roundCoord(m.position[0]),
      y: roundCoord(m.position[1]),
      category: 'motorboat',
      title: 'Motorboat',
    });
  } else if (String(m.categoryId) === '4') {
    vladPois.push({
      id: `vladivostok-poi-${m.id}`,
      x: roundCoord(m.position[0]),
      y: roundCoord(m.position[1]),
      category: 'craft_bench',
      title: 'Craft Bench',
    });
  }
}

// Vladivostok Diaries (All 11 Sam's Story notes: 3 verified wiki pins upgraded + 8 estimated pins)
const vladMappedDiaryDefs = [
  {
    id: 1,
    itemId: 'vladivostok-diary-01',
    name: 'Note to Korzh',
    description: 'Second floor of the first building explored after getting the motorboat, next to a body near an open window just before the NVG room.',
  },
  {
    id: 6,
    itemId: 'vladivostok-diary-02',
    name: 'Absence Note',
    description: 'Ground floor music/classroom area of the abandoned school across the flooded plaza, on a desk near the barricaded stairs.',
  },
  {
    id: 9,
    itemId: 'vladivostok-diary-03',
    name: "Survivor's Note",
    description: 'Multi-story residential building where you locate the Captain, on the window ledge beside the pipe you slide down.',
  },
];
for (const d of vladMappedDiaryDefs) {
  const pos = posOf(vladMk, d.id);
  const pinId = `vladivostok-pin-${d.id}`;
  addItem({
    id: d.itemId,
    chapterId: 'sams-story',
    category: 'diary',
    name: d.name,
    description: d.description,
    pinId,
  });
  vladPins.push({
    id: pinId,
    ...pos,
    category: 'diary',
    title: d.name,
    description: d.description,
    itemIds: [d.itemId],
  });
}

const vladExtraDiaryDefs = [
  {
    pinId: 'vladivostok-pin-diary-04',
    itemId: 'vladivostok-diary-04',
    x: 452,
    y: 585,
    name: 'A Note from Korzh',
    description: 'On a sofa upstairs in the first building entered on the way to confront the sniper. (Estimated map coordinate)',
  },
  {
    pinId: 'vladivostok-pin-diary-05',
    itemId: 'vladivostok-diary-05',
    x: 505,
    y: 600,
    name: 'Company Charter',
    description: 'Locked inside the Car Dealership safe. (Estimated map coordinate)',
    missableNote: 'Speak with the two feuding brothers nearby to learn the Car Dealership safe combination.',
  },
  {
    pinId: 'vladivostok-pin-diary-06',
    itemId: 'vladivostok-diary-06',
    x: 572,
    y: 560,
    name: "Engineer's Note",
    description: 'Past the lurker minefield toward the Fire Depot, climb the ladder into the bandit hideout and check the small fridge/safe on the right. (Estimated map coordinate)',
  },
  {
    pinId: 'vladivostok-pin-diary-07',
    itemId: 'vladivostok-diary-07',
    x: 635,
    y: 515,
    name: 'A Note from the Boss',
    description: 'After raising the gate into the toxic fog zone, on a crate inside the first worm-infested building. (Estimated map coordinate)',
  },
  {
    pinId: 'vladivostok-pin-diary-08',
    itemId: 'vladivostok-diary-08',
    x: 672,
    y: 480,
    name: "Tail's Diary",
    description: 'Upper level of the docked ship with a glowing pharmacy sign, on a table beside the walkway. (Estimated map coordinate)',
  },
  {
    pinId: 'vladivostok-pin-diary-09',
    itemId: 'vladivostok-diary-09',
    x: 618,
    y: 415,
    name: "A Guard's Journal",
    description: 'Inside the converted bus safehouse across from a workbench just after exiting the toxic fog before the Fire Depot. (Estimated map coordinate)',
  },
  {
    pinId: 'vladivostok-pin-diary-10',
    itemId: 'vladivostok-diary-10',
    x: 612,
    y: 315,
    name: "Boss' Notice",
    description: 'Inside the Fire Depot: after picking up the protective suits, head upstairs to the desk right before the zipline. (Estimated map coordinate)',
  },
  {
    pinId: 'vladivostok-pin-diary-11',
    itemId: 'vladivostok-diary-11',
    x: 642,
    y: 235,
    name: "Seryi's Note",
    description: 'Immediately after taking the Fire Depot zipline, enter the ruined house ahead and check the dresser left of the workbench. (Estimated map coordinate)',
  },
];
for (const d of vladExtraDiaryDefs) {
  const item = {
    id: d.itemId,
    chapterId: 'sams-story',
    category: 'diary',
    name: d.name,
    description: d.description.replace(' (Estimated map coordinate)', ''),
    pinId: d.pinId,
  };
  if (d.missableNote) item.missableNote = d.missableNote;
  addItem(item);
  vladPins.push({
    id: d.pinId,
    x: d.x,
    y: d.y,
    category: 'diary',
    title: d.name,
    description: d.description,
    itemIds: [d.itemId],
  });
}

// Vladivostok Sheet Music / Harmonica Melodies (9)
const vladMelodyDefs = [
  { id: 7, num: 1, desc: 'Harmonica Melody #1 in Vladivostok.' },
  { id: 23, num: 2, desc: 'Found by the piano.' },
  { id: 10, num: 3, desc: 'Harmonica Melody #3 in Vladivostok.' },
  { id: 13, num: 4, desc: 'Harmonica Melody #4 in Vladivostok.' },
  { id: 18, num: 5, desc: 'Harmonica Melody #5 in Vladivostok.' },
  { id: 31, num: 6, desc: 'Harmonica Melody #6 in Vladivostok.' },
  { id: 32, num: 7, desc: 'Up the ladder on the outside of the building, cut the traps, and go through the yellow door.' },
  { id: 35, num: 8, desc: 'From the pier, head right up the stairs along the walkway; pinned to the wall ahead.' },
  { id: 36, num: 9, desc: 'Attached to the side of a green rail car.' },
];
for (const sm of vladMelodyDefs) {
  const pos = posOf(vladMk, sm.id);
  const pinId = `vladivostok-pin-${sm.id}`;
  const itemId = `vladivostok-melody-0${sm.num}`;
  addItem({
    id: itemId,
    chapterId: 'sams-story',
    category: 'sheet_music',
    name: `Harmonica Melody #${sm.num}`,
    description: sm.desc,
    pinId,
  });
  vladPins.push({
    id: pinId,
    ...pos,
    category: 'sheet_music',
    title: `Harmonica Melody #${sm.num}`,
    description: sm.desc,
    itemIds: [itemId],
  });
}

// Vladivostok Suit Upgrades (5)
const vladSuitDefs = [
  { id: 2, slug: 'night-vision-goggles', name: 'Night Vision Goggles', desc: "Suit upgrade found in Vladivostok (Sam's Story)." },
  { id: 3, slug: 'throwing-weapons-harness', name: 'Throwing Weapons Harness', desc: "Increases throwing weapon carrying capacity (Sam's Story)." },
  { id: 14, slug: 'reinforced-helmet', name: 'Reinforced Helmet', desc: "Reinforced helmet upgrade in Vladivostok (Sam's Story)." },
  { id: 16, slug: 'ammo-pouches', name: 'Ammo Pouches', desc: "Increases ammo carrying capacity in Vladivostok (Sam's Story)." },
  { id: 25, slug: 'extended-battery', name: 'Extended Battery', desc: 'Upstairs, head to the balcony, kick the boxes in the doorway, and shoot the glass jars inside the cubby behind.' },
];
for (const su of vladSuitDefs) {
  const pos = posOf(vladMk, su.id);
  const pinId = `vladivostok-pin-${su.id}`;
  const itemId = `vladivostok-suit-${su.slug}`;
  addItem({
    id: itemId,
    chapterId: 'sams-story',
    category: 'suit_upgrade',
    name: su.name,
    description: su.desc,
    pinId,
  });
  vladPins.push({
    id: pinId,
    ...pos,
    category: 'suit_upgrade',
    title: `${su.name} Upgrade`,
    description: su.desc,
    itemIds: [itemId],
  });
}

// Vladivostok Weapon Upgrades (11 pins -> 23 items, Sammy & Stallion tags)
const vladWeaponPinDefs = [
  {
    id: 20,
    title: 'Sammy Rifle',
    description: 'In the same room on the banister as the armor upgrade.',
    items: [
      { id: 'vladivostok-mod-sammy-rifle', name: 'Sammy Rifle', weapon: 'Sammy', description: 'Found on the banister in the same room as the armor upgrade.' },
    ],
  },
  {
    id: 21,
    title: 'Sammy Sight & Laser Bundle',
    description: 'Sammy rifle attachments featuring reflex sight and laser sight.',
    items: [
      { id: 'vladivostok-mod-sammy-reflex', name: 'Sammy Reflex Sight', weapon: 'Sammy', description: 'Reflex sight attachment for the Sammy rifle.' },
      { id: 'vladivostok-mod-sammy-laser', name: 'Sammy Laser Sight', weapon: 'Sammy', description: 'Laser sight attachment for the Sammy rifle.' },
    ],
  },
  {
    id: 22,
    title: 'Stallion Suppressor & Laser',
    description: 'Stallion pistol suppressor and laser sight attachments.',
    items: [
      { id: 'vladivostok-mod-stallion-suppressor', name: 'Stallion Suppressor', weapon: 'Stallion', description: 'Suppressor attachment for the Stallion pistol.' },
      { id: 'vladivostok-mod-stallion-laser', name: 'Stallion Laser Sight', weapon: 'Stallion', description: 'Laser sight attachment for the Stallion pistol.' },
    ],
  },
  {
    id: 24,
    title: 'Stallion Mag & Thermal Sight',
    description: 'Cut the rope through the hole in the wall next to the red door.',
    items: [
      { id: 'vladivostok-mod-stallion-ext-mag-1', name: 'Stallion Extended Magazine', weapon: 'Stallion', description: 'Extended magazine found behind the red door after cutting the rope through the wall opening.' },
      { id: 'vladivostok-mod-sammy-thermal-sight', name: 'Thermal Sight', weapon: 'Sammy', description: 'Thermal sight found behind the red door after cutting the rope through the wall opening.' },
    ],
  },
  {
    id: 26,
    title: 'Stallion Mag & Laser (Canal)',
    description: 'Crawl under the table through the hole in the wall; attachments lie on the table inside.',
    items: [
      { id: 'vladivostok-mod-stallion-ext-mag-2', name: 'Stallion Extended Magazine (Canal)', weapon: 'Stallion', description: 'Extended magazine found on the table reached by crawling under the table and through the wall opening.' },
      { id: 'vladivostok-mod-stallion-laser-2', name: 'Stallion Laser Sight (Canal)', weapon: 'Stallion', description: 'Laser sight found on the table reached by crawling under the table and through the wall opening.' },
    ],
  },
  {
    id: 27,
    title: 'Stallion Suppressor & Reflex',
    description: 'Same room as the Reinforced Helmet; pass through the red door and around the balcony to reach the valve.',
    items: [
      { id: 'vladivostok-mod-stallion-suppressor-2', name: 'Stallion Suppressor (Red Door)', weapon: 'Stallion', description: 'Suppressor found via the red door balcony past the Reinforced Helmet room.' },
      { id: 'vladivostok-mod-stallion-reflex', name: 'Stallion Reflex Sight', weapon: 'Stallion', description: 'Reflex sight found via the red door balcony past the Reinforced Helmet room.' },
    ],
  },
  {
    id: 28,
    title: 'Sammy Mag, Reflex & NVG Bundle',
    description: 'From the workbench, cross the makeshift bridge through the corner of the building and crawl under the table.',
    items: [
      { id: 'vladivostok-mod-sammy-ext-mag-1', name: 'Sammy Extended Magazine', weapon: 'Sammy', description: 'Extended magazine found past the makeshift bridge from the workbench.' },
      { id: 'vladivostok-mod-sammy-closed-reflex', name: 'Closed Reflex Sight', weapon: 'Sammy', description: 'Closed reflex sight found past the makeshift bridge from the workbench.' },
      { id: 'vladivostok-mod-sammy-nvg-scope', name: 'Night Vision Scope', weapon: 'Sammy', description: 'Night vision binoculars/scope found past the makeshift bridge from the workbench.' },
    ],
  },
  {
    id: 30,
    title: 'Sammy Heavy Stock & High-Cap Mag',
    description: 'Located beside the motorboat dock.',
    items: [
      { id: 'vladivostok-mod-sammy-heavy-stock', name: 'Sammy Heavy Stock', weapon: 'Sammy', description: 'Heavy stock found by the motorboat dock.' },
      { id: 'vladivostok-mod-sammy-high-cap-mag', name: 'Sammy High-Capacity Magazine', weapon: 'Sammy', description: 'High-capacity magazine found by the motorboat dock.' },
    ],
  },
  {
    id: 33,
    title: 'Stallion Stock & Full-Auto',
    description: 'Go through the right side under bandit sign 312 to open the rusted door.',
    items: [
      { id: 'vladivostok-mod-stallion-stable-stock', name: 'Stallion Stable Stock', weapon: 'Stallion', description: 'Stable stock found behind the rusted door beneath bandit sign 312.' },
      { id: 'vladivostok-mod-stallion-full-auto', name: 'Stallion Full-Auto Receiver', weapon: 'Stallion', description: 'Full-auto modification found behind the rusted door beneath bandit sign 312.' },
    ],
  },
  {
    id: 34,
    title: 'Sammy Reinforced Stock & Ext Mag',
    description: "From the marker, head to the first red flag and up the walkway by the body while searching for the Captain's friends.",
    items: [
      { id: 'vladivostok-mod-sammy-reinforced-stock', name: 'Sammy Reinforced Stock', weapon: 'Sammy', description: 'Reinforced stock on the walkway past the first red flag.' },
      { id: 'vladivostok-mod-sammy-ext-mag-2', name: 'Sammy Extended Magazine (Pier)', weapon: 'Sammy', description: 'Extended magazine on the walkway past the first red flag.' },
    ],
  },
  {
    id: 37,
    title: 'Railcar Scope, Mag & Flashlight',
    description: 'After finding Melody #9, grab petrol by the fire to fill the generator, lift the blue water container, and crawl through the pipe.',
    items: [
      { id: 'vladivostok-mod-sammy-collimator', name: 'Closed Collimator Scope', weapon: 'Sammy', description: 'Collimator scope reached via the generator-powered water container and pipe near Melody #9.' },
      { id: 'vladivostok-mod-stallion-ext-mag-3', name: 'Stallion Extended Magazine (Railcar)', weapon: 'Stallion', description: 'Extended magazine reached via the generator-powered water container and pipe near Melody #9.' },
      { id: 'vladivostok-mod-stallion-flashlight', name: 'Tactical Flashlight', weapon: 'Stallion', description: 'Flashlight attachment reached via the generator-powered water container and pipe near Melody #9.' },
    ],
  },
];
for (const wp of vladWeaponPinDefs) {
  const pos = posOf(vladMk, wp.id);
  const pinId = `vladivostok-pin-${wp.id}`;
  for (const it of wp.items) {
    addItem({
      id: it.id,
      chapterId: 'sams-story',
      category: 'weapon_upgrade',
      name: it.name,
      weapon: it.weapon,
      description: it.description,
      pinId,
    });
  }
  vladPins.push({
    id: pinId,
    ...pos,
    category: 'weapon_upgrade',
    title: wp.title,
    description: wp.description,
    itemIds: wp.items.map((x) => x.id),
  });
}

const vladivostokMap = {
  id: 'vladivostok',
  chapterId: 'sams-story',
  name: "Vladivostok (Sam's Story)",
  segment: 'dlc',
  bounds: [1024, 1024],
  imagePath: '/assets/maps/vladivostok.png',
  pins: vladPins,
  pois: vladPois,
};

// ---------- ACHIEVEMENTS (68 total: 52 Base + 8 Two Colonels + 8 Sam's Story) ----------
const ACHIEVEMENTS = [
  // Base Game — Moscow (2)
  { id: 'brakeman', storefrontIds: {}, segment: 'base', chapterId: 'moscow', name: 'Brakeman', description: 'Detach all cars on the Moscow level.', isMissable: true },
  { id: 'exodus', storefrontIds: {}, segment: 'base', chapterId: 'moscow', name: 'Exodus', description: 'Complete the Moscow level.' },
  // Base Game — Winter (1)
  { id: 'aurora', storefrontIds: {}, segment: 'base', chapterId: 'winter', name: 'Aurora', description: 'Name the locomotive.' },
  // Base Game — The Volga (7)
  { id: 'regatta', storefrontIds: {}, segment: 'base', chapterId: 'the-volga', name: 'Regatta', description: 'Get into a boat.' },
  { id: 'railwayman', storefrontIds: {}, segment: 'base', chapterId: 'the-volga', name: 'Railwayman', description: 'Get into the trolley.' },
  { id: 'friend-of-the-crew', storefrontIds: {}, segment: 'base', chapterId: 'the-volga', name: 'Friend of the Crew', description: "Find the guitar and teddy bear on the Volga level.", isMissable: true },
  { id: 'long-distance-passenger', storefrontIds: {}, segment: 'base', chapterId: 'the-volga', name: 'Long Distance Passenger', description: 'Find the passenger train car.', isMissable: true },
  { id: 'fisherman', storefrontIds: {}, segment: 'base', chapterId: 'the-volga', name: 'Fisherman', description: 'Kill the Tsar-Fish (Catfish).', isMissable: true },
  { id: 'lower-the-bridge', storefrontIds: {}, segment: 'base', chapterId: 'the-volga', name: 'Lower the Bridge', description: 'Complete the Volga level.' },
  { id: 'duke', storefrontIds: {}, segment: 'base', chapterId: 'the-volga', name: 'Duke', description: 'Duke survives the Volga chapter.', isMissable: true },
  // Base Game — Yamantau (2)
  { id: 'righteous-vengeance', storefrontIds: {}, segment: 'base', chapterId: 'yamantau', name: 'Righteous Vengeance', description: 'Kill 90 cannibals.', isMissable: true },
  { id: 'spoiled-dinner', storefrontIds: {}, segment: 'base', chapterId: 'yamantau', name: 'Spoiled Dinner', description: 'Complete the Yamantau level.' },
  // Base Game — The Caspian (6)
  { id: 'driver', storefrontIds: {}, segment: 'base', chapterId: 'the-caspian', name: 'Driver', description: 'Drive the Bukhanka van.' },
  { id: 'carmaheddon', storefrontIds: {}, segment: 'base', chapterId: 'the-caspian', name: 'Carmaheddon', description: 'Make 50 kills with the Bukhanka.' },
  { id: 'roller-coaster', storefrontIds: {}, segment: 'base', chapterId: 'the-caspian', name: 'Roller Coaster', description: 'Use the bucket lift on the Caspian level to reach the oasis.' },
  { id: 'complete-road-map', storefrontIds: {}, segment: 'base', chapterId: 'the-caspian', name: 'Complete Road Map', description: 'Find the maps in the laboratory.' },
  { id: 'new-order', storefrontIds: {}, segment: 'base', chapterId: 'the-caspian', name: 'New Order', description: 'Complete the Caspian level.' },
  { id: 'damir', storefrontIds: {}, segment: 'base', chapterId: 'the-caspian', name: 'Damir', description: 'Damir stays with the crew.', isMissable: true },
  // Base Game — Summer (1)
  { id: 'gorko', storefrontIds: {}, segment: 'base', chapterId: 'summer', name: "Gor'ko!", description: 'Attend the wedding on the Summer level.', isMissable: true },
  // Base Game — The Taiga (6)
  { id: 'decommunization', storefrontIds: {}, segment: 'base', chapterId: 'the-taiga', name: 'Decommunization', description: "Destroy the biggest statue in front of the children's camp on the Taiga level.", isMissable: true },
  { id: 'master-of-the-forest', storefrontIds: {}, segment: 'base', chapterId: 'the-taiga', name: 'Master of the Forest', description: 'Stand your ground against the Bear at the first encounter.' },
  { id: '5-oclock', storefrontIds: {}, segment: 'base', chapterId: 'the-taiga', name: "5 O'Clock", description: "Take part in the Admiral's tea party on the Taiga level.", isMissable: true },
  { id: 'forest-child', storefrontIds: {}, segment: 'base', chapterId: 'the-taiga', name: 'Forest Child', description: 'Finish the Taiga level without attacking anyone or getting noticed.', isMissable: true },
  { id: 'sword-of-damocles', storefrontIds: {}, segment: 'base', chapterId: 'the-taiga', name: 'Sword of Damocles', description: 'Complete the Taiga level.' },
  { id: 'alyosha', storefrontIds: {}, segment: 'base', chapterId: 'the-taiga', name: 'Alyosha', description: "Alyosha doesn't get wounded on the Taiga level.", isMissable: true },
  // Base Game — The Dead City (2)
  { id: 'putrification', storefrontIds: {}, segment: 'base', chapterId: 'the-dead-city', name: 'Putrification', description: 'Pass the putrid tunnel.' },
  { id: 'guide', storefrontIds: {}, segment: 'base', chapterId: 'the-dead-city', name: 'Guide', description: 'Pass the Research Facility without killing a Blind One on the Dead City level.', isMissable: true },
  // Base Game — Endings & Difficulty (4)
  { id: 'full-strength', storefrontIds: {}, segment: 'base', chapterId: 'endings', name: 'Full Strength', description: "Duke and Damir stay with the crew, and Alyosha doesn't get wounded.", isMissable: true },
  { id: 'eternal-voyage', storefrontIds: {}, segment: 'base', chapterId: 'endings', name: 'Eternal Voyage', description: 'Save Anna by paying the ultimate price (bad ending).', isMissable: true },
  { id: 'your-destination', storefrontIds: {}, segment: 'base', chapterId: 'endings', name: 'Your Destination', description: 'Assume command of the Order (good ending).', isMissable: true },
  { id: 'hardcore', storefrontIds: {}, segment: 'base', chapterId: 'endings', name: 'Hardcore', description: 'Complete the game in Ranger Hardcore mode.' },
  // Base Game — Global Collectibles, Crafting & Combat (18)
  { id: 'librarian', storefrontIds: {}, segment: 'base', name: 'Librarian', description: 'Find all 70 hidden Diary pages.', isMissable: true },
  { id: 'old-world-pictures', storefrontIds: {}, segment: 'base', name: 'Old World Pictures', description: 'Find all 21 postcards.', isMissable: true },
  { id: 'dressed-for-success', storefrontIds: {}, segment: 'base', name: 'Dressed for Success', description: "Find all upgrades for Artyom's suit.", isMissable: true },
  { id: 'gunsmith', storefrontIds: {}, segment: 'base', name: 'Gunsmith', description: 'Install a modification of each category on a single weapon.' },
  { id: 'professional', storefrontIds: {}, segment: 'base', name: 'Professional', description: 'Make at least one kill with every ranged weapon.' },
  { id: 'tidyman', storefrontIds: {}, segment: 'base', name: 'Tidyman', description: 'Spend 500 chemical resources on cleaning weapons.' },
  { id: 'handyman', storefrontIds: {}, segment: 'base', name: 'Handyman', description: 'Spend 500 consumable resources on crafting.' },
  { id: 'martian', storefrontIds: {}, segment: 'base', name: 'Martian', description: 'Patch the gas mask.' },
  { id: 'last-breath', storefrontIds: {}, segment: 'base', name: 'Last Breath', description: 'After running out of filters in a hazard zone, craft a new one while suffocating.' },
  { id: 'antibiotic', storefrontIds: {}, segment: 'base', name: 'Antibiotic', description: 'Kill 300 mutants.' },
  { id: 'stay-back', storefrontIds: {}, segment: 'base', name: 'Stay Back', description: 'Kill 50 enemies at long distance.' },
  { id: 'silent-marksman', storefrontIds: {}, segment: 'base', name: 'Silent Marksman', description: 'Kill 30 enemies with the Tikhar.' },
  { id: 'robin-hood', storefrontIds: {}, segment: 'base', name: 'Robin Hood', description: 'Kill 30 enemies with the Crossbow.' },
  { id: 'headhunter', storefrontIds: {}, segment: 'base', name: 'Headhunter', description: 'Kill 300 human enemies.' },
  { id: 'saboteur', storefrontIds: {}, segment: 'base', name: 'Saboteur', description: 'Melee-kill or stun 50 enemies.' },
  { id: 'kaleidoscope', storefrontIds: {}, segment: 'base', name: 'Kaleidoscope', description: 'Kill 3 enemies using a sniper scope while wearing the gas mask and using Night Vision Goggles.' },
  { id: 'firebird', storefrontIds: {}, segment: 'base', name: 'Firebird', description: 'Kill a Demon with fire.' },
  { id: 'join-us-on-air', storefrontIds: {}, segment: 'base', name: 'Join Us on Air', description: 'Find a tune on the radio.' },
  // Base Game — New Game+ (3)
  { id: 'toy-seller', storefrontIds: {}, segment: 'base', name: 'Toy Seller', description: 'Find 3 toys in New Game+ mode: teddy bear, sun, and fish.', isMissable: true },
  { id: 'mutation', storefrontIds: {}, segment: 'base', chapterId: 'endings', name: 'Mutation', description: 'Complete the game in New Game+ mode using any modification.' },
  { id: 'iron-mode', storefrontIds: {}, segment: 'base', chapterId: 'endings', name: 'Iron Mode', description: 'Complete the game in Iron Mode.' },

  // DLC 1 — The Two Colonels (8)
  { id: 'ttc-new-year', storefrontIds: {}, segment: 'dlc', chapterId: 'the-two-colonels', name: 'New Year', description: 'Celebrate the New Year in The Two Colonels chapter.' },
  { id: 'ttc-duty-and-conscience', storefrontIds: {}, segment: 'dlc', chapterId: 'the-two-colonels', name: 'Duty and Conscience', description: 'Make a moral choice in The Two Colonels chapter.' },
  { id: 'ttc-father-and-son', storefrontIds: {}, segment: 'dlc', chapterId: 'the-two-colonels', name: 'Father and Son', description: 'Provide guidance for Kirill in The Two Colonels chapter.' },
  { id: 'ttc-real-colonel', storefrontIds: {}, segment: 'dlc', chapterId: 'the-two-colonels', name: 'Real Colonel', description: 'Complete The Two Colonels chapter.' },
  { id: 'ttc-the-whole-picture', storefrontIds: {}, segment: 'dlc', chapterId: 'the-two-colonels', name: 'The Whole Picture', description: 'Find all 9 hidden Diary pages in The Two Colonels chapter.', isMissable: true },
  { id: 'ttc-quite-heavy', storefrontIds: {}, segment: 'dlc', chapterId: 'the-two-colonels', name: "Mind You, It's Quite Heavy!", description: "Kill 3 Nosalises with the flamethrower's melee attack.", isMissable: true },
  { id: 'ttc-dodge-master', storefrontIds: {}, segment: 'dlc', chapterId: 'the-two-colonels', name: 'Dodge Master', description: "Dodge all of the Blind One's throwing attacks.", isMissable: true },
  { id: 'ttc-just-a-scratch', storefrontIds: {}, segment: 'dlc', chapterId: 'the-two-colonels', name: "It's Just a Scratch", description: 'Complete The Two Colonels chapter without using any Medkits on Normal or higher difficulty.', isMissable: true },

  // DLC 2 — Sam's Story (8)
  { id: 'ss-last-hero', storefrontIds: {}, segment: 'dlc', chapterId: 'sams-story', name: 'The Last Hero', description: "Complete the Sam's Story chapter." },
  { id: 'ss-man-of-principle', storefrontIds: {}, segment: 'dlc', chapterId: 'sams-story', name: 'A Man of Principle', description: "Complete the Sam's Story chapter earning the Captain's full trust.", isMissable: true },
  { id: 'ss-cinephile', storefrontIds: {}, segment: 'dlc', chapterId: 'sams-story', name: 'Cinephile', description: "Organize a documentary screening in the Sam's Story chapter.", isMissable: true },
  { id: 'ss-trapper', storefrontIds: {}, segment: 'dlc', chapterId: 'sams-story', name: 'Trapper', description: "Set all 5 traps in the Sam's Story chapter as the Captain requests.", isMissable: true },
  { id: 'ss-great-owl', storefrontIds: {}, segment: 'dlc', chapterId: 'sams-story', name: 'Great Owl', description: "Find all the Night Hunters' secret stashes in the Sam's Story chapter.", isMissable: true },
  { id: 'ss-music-lover', storefrontIds: {}, segment: 'dlc', chapterId: 'sams-story', name: 'Music Lover', description: "Collect all harmonica melodies in the Sam's Story chapter.", isMissable: true },
  { id: 'ss-lord-of-war', storefrontIds: {}, segment: 'dlc', chapterId: 'sams-story', name: 'Lord of War', description: "Collect all upgrades for the Sammy rifle and Stallion pistol in the Sam's Story chapter.", isMissable: true },
  { id: 'ss-untouchable', storefrontIds: {}, segment: 'dlc', chapterId: 'sams-story', name: 'Untouchable', description: "Complete Sam's Story on Normal or higher difficulty without dying in Batwing encounters.", isMissable: true },
];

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
console.log('Generated all Phase 1 static JSON catalogs and src/data/index.ts');
