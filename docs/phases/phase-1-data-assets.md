# Phase 1 — Data Extraction, Cleanup & Local Assets

**Status:** Completed & Validated (Ready to Commit)  
**Spec Reference:** `docs/project-architecture.md` (`[ARC-04]`, `[ARC-08]`) & `docs/project-blueprint.md` (`[SEC-03]`, `[SEC-04]`)

## Summary
Implemented the exact TypeScript data contracts from `[ARC-04]`, built reproducible extraction/generation/validation scripts in `scripts/`, downloaded all 6 map backgrounds and 20 local marker icons into `public/assets/`, cleaned all wiki typos/duplicates, filled in missing Base Game / DLC diaries and Taiga weapon upgrades, and validated 100% bidirectional integrity with zero external URLs.

## Files Created / Modified
- **TypeScript Contracts (`src/types/`)**
  - `src/types/catalog.ts` — `GameSegment`, `ItemCategory`, `Chapter`, `ObtainableItem`, `Achievement`
  - `src/types/map.ts` — `PoiCategory`, `MapPin`, `MapPoi`, `RegionMapData`
  - `src/types/save.ts` — `PlaythroughProfile`, `UserProgressSave`
  - `src/types/index.ts` — barrel re-export
- **Scripts (`scripts/`)**
  - `scripts/extract-wiki-maps.mjs` — parses `RLCONF.interactiveMaps` from `raw-wiki-maps/*.html`, fetches Fandom map backgrounds (converting JPEGs to genuine PNGs via PowerShell `System.Drawing.Image`), fetches 18 unique wiki icons + 2 alias copies (`motorboat.png`, `wolf-den.png`), writes raw intermediate JSON to scratch
  - `scripts/generate-catalogs.mjs` — deterministically builds all `src/data/*.json` catalogs and `src/data/index.ts`
  - `scripts/validate-data.mjs` — enforces zero external URLs/wiki markup, unique IDs, bounds checks, bidirectional `pinId` ↔ `itemIds` integrity, and valid local PNG headers
- **Static JSON Catalogs (`src/data/`)**
  - `src/data/chapters.json` — 14 canonical chapters (6 mapped, 8 linear)
  - `src/data/items.json` — 197 obtainables (172 mapped, 25 linear)
  - `src/data/achievements.json` — 68 achievements (52 base incl. 3 NG+, 8 *The Two Colonels*, 8 *Sam's Story*)
  - `src/data/maps/volga.json`, `yamantau.json`, `caspian.json`, `taiga.json`, `dead-city.json`, `vladivostok.json`
  - `src/data/index.ts` — typed barrel export imported by TypeScript for strict JSON validation
- **Local Offline Assets (`public/assets/`)**
  - `public/assets/maps/`: `volga.png`, `yamantau.png`, `caspian.png`, `taiga.png`, `dead-city.png`, `vladivostok.png`
  - `public/assets/icons/` (20 PNGs): `safehouse.png`, `craft-bench.png`, `rowboat.png`, `motorboat.png`, `bandit-camp.png`, `mutant-nest.png`, `wolf-den.png`, `bonfire.png`, `diary.png`, `postcard.png`, `sheet-music.png`, `suit-upgrade.png`, `weapon-upgrade.png`, `night-vision-goggles.png`, `guitar.png`, `nastyas-teddy.png`, `radiation-zone.png`, `objective.png`, `sauls-van.png`, `krests-railcar.png`
- **Config Modified**
  - `tsconfig.json` — added `"resolveJsonModule": true`
- **Untouched:** `docs/project-blueprint.md`, `docs/project-architecture.md`, `raw-wiki-maps/*`

## Key Data & Cleanup Decisions
- **Wiki Typo & Markup Cleanup:**
  - *The Dead City*: Resolved duplicate `"Postcard 21"` — marker `id=2` (`[399, 1766.88]`) corrected to **Postcard #20**, marker `id=6` (`[404, 1666]`) retained as **Postcard #21**. Fixed `"worn-out dairy"` → **Worn-Out Diary**.
  - *The Volga*: Fixed `"Tsar Dish room Key"` → **Tsar-Fish Room Key**, cleaned `"You'll Kalash heavy stock"`, stripped `<nowiki>` and `[[...]]` links.
  - *The Caspian*: Fixed blank `"Diary "` (`id=76`) → **Diary #36**, `"basterd"` → **Bastard**, `"shambles"` → **Shambler**, cleaned `<nowiki>` tags. Mapped `"The Hermit"` (`id=68`) → `craft_bench` and `"Optional Safehouse"` (`id=53`) → `safehouse`.
  - *Vladivostok*: Normalized `"m4"` → **Sammy** and `"hand gun"`/`"HG"` → **Stallion**; fixed `"silerncer"`, `"makshift"`, `"renforced"`, `"walway"`, `"genorator"`, `"throo"`.
- **Gap Closures (Post-Initial Extraction):**
  - *Base Game Diaries (71 total)*: Added the 2 missing Research Institute entries in Dead City (**Dusty Notebook**, **Shopping List**). Total Base Game diaries = `71` (the *Librarian* achievement states 70 and unlocks upon collecting all 71).
  - *Sam's Story Diaries (11 total)*: Renamed the 3 verified wiki diary pins to canonical names (**Note to Korzh**, **Absence Note**, **Survivor's Note**) and supplemented the remaining 8 named entries (`#4`–`#11`) with estimated coordinates.
  - *The Taiga Weapons (6 items across 5 pins)*: Added notable **Helsing** crossbow & upgrades plus a bundled **Valve + Kalash** pirate watchtower cache.
- **Bundled Multi-Item Pins:** 16 multi-item pins link to arrays of individual Tab 1 item IDs (across Volga, Yamantau, Caspian, Taiga, and Vladivostok).
- **NG+ Dual-Spawn Fish Trinket:** Both Volga spawn pins (`volga-pin-102` bar & `volga-pin-103` rail) link to the single item `volga-side-fish-trinket` (`item.pinId` points to spawn A).
- **Omitted Non-`PoiCategory` Wiki Landmarks (5):** Excluded from `pois[]` to stay strictly within `[ARC-04]`'s 8-value `PoiCategory` union (their icons remain in `public/assets/icons/`):
  - *The Volga*: `Radiation Zone` (`id=14`), `Krest's Railcar` (`id=36`)
  - *The Caspian*: `Saul's Van` (`id=66`), `The False Baron` (`id=47`), `Anna Meeting Spot` (`id=71`)
- **The Two Colonels DLC:** Contains 9 diary pages and 0 postcards.

## Verified Counts
| Metric | Count | Details |
| --- | ---: | --- |
| Chapters | **14** | 6 mapped, 8 linear |
| Obtainable Items | **197** | 172 mapped, 25 linear |
| Map Pins | **152** | Includes 16 bundled multi-item pins |
| Map POIs | **81** | Strictly map-only reference layers |
| Achievements | **68** | 52 Base Game (incl. 3 NG+) + 8 *Two Colonels* + 8 *Sam's Story* |
| Map PNGs | **6** | `2048×2048` base maps, `1024×1024` Vladivostok |
| Icon PNGs | **20** | 18 unique wiki icons + 2 aliases (`motorboat.png`, `wolf-den.png`) |

**Per-Map Breakdown:**
| Map ID | Bounds | Pins | POIs | Items |
| --- | --- | ---: | ---: | ---: |
| `the-volga` | `2048×2048` | 41 | 33 | 42 |
| `yamantau` | `2048×2048` | 10 | 0 | 11 |
| `the-caspian` | `2048×2048` | 26 | 22 | 31 |
| `the-taiga` | `2048×2048` | 29 | 15 | 30 |
| `the-dead-city` | `2048×2048` | 10 | 2 | 10 |
| `vladivostok` | `1024×1024` | 36 | 9 | 48 |

**Item Breakdown by Category:** `diary` 91 (71 Base + 9 Two Colonels + 11 Sam's Story), `postcard` 21, `sheet_music` 9, `side_item` 4, `weapon_upgrade` 53, `suit_upgrade` 19.

**Linear Chapter Items:** `moscow` (12), `winter` (1), `spring` (1), `summer` (1), `autumn` (1), `the-two-colonels` (9).

## Estimated Coordinates to Review Visually in Phase 4
All coordinates use a **bottom-left origin** (`[x, y]`).

### Yamantau (`2048×2048`)
> `yamantau.png` is an **exterior Soviet topographic map** (`г. Ямантау 1640.4`), not an interior bunker floorplan. Diary Page #1 (`[1021.06, 1634.83]`) is the only verified wiki pin and sits at the bunker tunnel entrance; the 9 estimated pins are spaced in progression north of the entrance.

| Pin ID | Title | `[x, y]` |
| --- | --- | --- |
| `yamantau-pin-diary-01` | Diary Page #1 *(verified wiki)* | `[1021.06, 1634.83]` |
| `yamantau-pin-postcard-09` | Postcard #9 | `[955, 1695]` |
| `yamantau-pin-diary-02` | Diary Page #2 *(light-switch conditional)* | `[1015, 1715]` |
| `yamantau-pin-armory-kalash` | Armory Kalash & Attachments *(bundled ×2)* | `[1085, 1710]` |
| `yamantau-pin-diary-03` | Diary Page #3 | `[955, 1775]` |
| `yamantau-pin-gatling` | Gatling Heavy Gun | `[1035, 1785]` |
| `yamantau-pin-diary-04` | Officer's Diary 1 | `[1100, 1780]` |
| `yamantau-pin-postcard-08` | Postcard #8 | `[965, 1845]` |
| `yamantau-pin-diary-05` | Officer's Diary 2 | `[1035, 1855]` |
| `yamantau-pin-diary-06` | Officer's Diary 3 | `[1105, 1845]` |

### The Dead City (`2048×2048`)
| Pin ID | Title | `[x, y]` |
| --- | --- | --- |
| `dead-city-pin-dusty-notebook` | Dusty Notebook | `[1340, 1225]` |
| `dead-city-pin-shopping-list` | Shopping List | `[1380, 1310]` |

### Vladivostok — Sam's Story (`1024×1024`)
| Pin ID | Title | `[x, y]` |
| --- | --- | --- |
| `vladivostok-pin-diary-04` | A Note from Korzh | `[452, 585]` |
| `vladivostok-pin-diary-05` | Company Charter | `[505, 600]` |
| `vladivostok-pin-diary-06` | Engineer's Note | `[572, 560]` |
| `vladivostok-pin-diary-07` | A Note from the Boss | `[635, 515]` |
| `vladivostok-pin-diary-08` | Tail's Diary | `[672, 480]` |
| `vladivostok-pin-diary-09` | A Guard's Journal | `[618, 415]` |
| `vladivostok-pin-diary-10` | Boss' Notice | `[612, 315]` |
| `vladivostok-pin-diary-11` | Seryi's Note | `[642, 235]` |

### The Taiga (`2048×2048`)
| Pin ID | Title | `[x, y]` |
| --- | --- | --- |
| `taiga-pin-helsing-base` | Helsing Crossbow | `[295, 135]` |
| `taiga-pin-helsing-heavy-stock` | Helsing Heavy Stock & Forend | `[485, 225]` |
| `taiga-pin-helsing-8bolt-mag` | Helsing 8-Bolt Magazine | `[640, 745]` |
| `taiga-pin-helsing-twin-bow` | Helsing Twin Bow System | `[755, 1160]` |
| `taiga-pin-pirate-watchtower` | Pirate Watchtower Rifle Cache *(bundled ×2)* | `[785, 1525]` |

## Verification Results
- `node scripts/generate-catalogs.mjs` — succeeded cleanly
- `node scripts/validate-data.mjs` — `=== PHASE 1 DATA INTEGRITY PASSED ===` (0 errors)
- `npx.cmd tsc --noEmit` — passed (0 errors)
