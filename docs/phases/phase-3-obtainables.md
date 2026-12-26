# Phase 3 — Obtainables Tab (Overall + Collectibles & Gear/Mods Subtabs)

**Status:** Completed & Validated (Ready to Commit)  
**Active Spec Reference:** `docs/project-architecture-v2.md` (`[ARC-03]`–`[ARC-08]`)  
**Reference Checklists Aligned:** `docs/checklists/metro_exodus_complete_collectibles_checklist_by_gemini.html` (132) & `docs/checklists/metro_exodus_suit_utility_weapon_mods_checklist_by_gemini.html` (63)

## Summary
Aligned the TypeScript contracts, Zustand store, and static JSON catalog with both standalone checklists (**195 total items**: 132 Collectibles + 63 Gear & Mods) while preserving bidirectional `pinId` ↔ `maps/*.json` links for Phase 5. Hid the top TitleBar search input to avoid clashing with in-page search bars, removed the temporary Phase 2 smoke-test strip, and implemented all three synchronized views inside `src/tabs/ObtainablesTab/`: **Overall Obtainables** (with strictly in-place cascading filters), **Collectibles Checklist**, and **Gear & Mods Checklist**.

## Files Created / Modified
- **TypeScript Contracts (`src/types/`)**
  - `src/types/catalog.ts` — added `'night_hunter_stash'` and `'base_weapon'` to `ItemCategory`, added `ChecklistGroup` (`'collectibles' | 'gear-mods'`), and added `checklistGroup`, `checklistIndex`, `slot?`, and `tag?` to `ObtainableItem`.
  - `src/types/save.ts` — added optional `itemNotes?: Record<string, string>` to `PlaythroughProfile`.
- **Store & Services (`src/store/`, `src/services/`)**
  - `src/store/progressStats.ts` — updated category groupings and added `computeCollectiblesBreakdown` (`132` / `91` / `21` / `9` / `11`) and `computeGearModsBreakdown` (`63` / `13` / `12` / `29` / `9`).
  - `src/store/useProgressStore.ts` — added per-profile `itemNotes` seeding/cloning/resetting, `setItemNote(itemId, note)`, scoped `resetItemsByIds(itemIds, scopeLabel)` with 1-click Undo toast, and safe `merge` hydration for existing Phase 2 `localStorage` saves (backfilling `itemNotes` and new `visibleItemCategories`).
  - `src/services/backupService.ts` — added `'night_hunter_stash'` and `'base_weapon'` to `ALL_ITEM_CATEGORIES` and validated optional `itemNotes` on import (defaulting cleanly when absent).
- **Catalog Generation & Validation (`scripts/`, `src/data/`)**
  - `scripts/generate-catalogs.mjs` — parses the exact `COLLECTIBLES` (132) and `GEAR_ITEMS` (63) arrays directly from `docs/checklists/*.html` and merges them with verified/estimated coordinates from the 6 wiki HTML extracts to regenerate `src/data/items.json` and all 6 `src/data/maps/*.json` files.
  - `scripts/validate-data.mjs` — updated for `night_hunter_stash`, `base_weapon`, `checklistGroup`, exact `132 / 63 / 195` totals, and optional `pinId` on unpinned/story-given items while strictly enforcing bidirectional pin integrity.
  - `src/data/items.json`, `src/data/maps/*.json` — regenerated deterministically.
- **UI Components & Styling (`src/components/`, `src/styles/`, `src/App.tsx`)**
  - `src/components/TitleBar.tsx` — removed centered search bar & `Ctrl+K` shortcut (deferred to Phase 7) and balanced the bar with a clean draggable title region.
  - `src/components/CategoryPill.tsx` & `src/styles/theme.css` — added pill tokens & badges for `night_hunter_stash` (warm orange) and `base_weapon` (crisp sky/steel).
  - `src/App.tsx` — wired `<ObtainablesTab />`, removed the temporary Phase 2 Smoke Test strip and global search banner, kept Home clean for Phase 4, and added a live `mapFocusTarget` banner inside the Phase 5 Map placeholder to verify `"Locate on Map"` jumps immediately.
- **Obtainables Tab (`src/tabs/ObtainablesTab/`)** *(new)*
  - `index.tsx` — dispatches `obtainablesSubtab` (`'all'` | `'collectibles'` | `'gear-mods'`).
  - `ObtainableRow.tsx` — shared interactive row with animated checkbox, `#index`, color-coded category/slot/weapon/tag pills, inline `+ Note` / `Edit Note` per-profile editor, and `"Locate on Map"` button (`focusMapPin`) on pinned items.
  - `OverallObtainablesView.tsx` — overall progress panel, in-page search + `All | Obtained | Remaining`, **in-place** `All | Collectibles | Gear & Mods` filter (never navigates to subtabs) with cascading secondary type/weapon filters, chapter pills, and `"Reset Filters"` empty state.
  - `CollectiblesSubtabView.tsx` — beautified Collectibles checklist with **Copy Summary** + scoped **Reset Collectibles** (no duplicate Export/Import JSON buttons), `NixieProgressBar` (`X / 132`), 4-card breakdown (*Diaries 91, Postcards 21, Sheet Music 9, Stashes & Crew 11*), search/status/chapter/type filters, `#01`–`#132` rows, inline notes, and `"Locate on Map"`.
  - `GearModsSubtabView.tsx` — beautified Gear & Mods checklist with **Copy Summary** + scoped **Reset Gear & Mods** (no duplicate Export/Import JSON buttons), `NixieProgressBar` (`X / 63`), 4-card breakdown (*Main Suit & Utility 13 w/ Dressed for Success note, Base Weapons 12, Key & Rare Mods 29, Sam's Story Suit 9*), search/status/type/chapter filters, `#01`–`#63` rows, slot/tag badges, inline notes, `"Locate on Map"`, and workbench tip footer.
  - `ScopedResetModal.tsx` & `copySummary.ts` — glassmorphic scoped reset confirmation modal and clipboard summary helper with fallback.
- **Untouched:** `docs/project-blueprint.md`, `docs/project-architecture.md`, `docs/project-architecture-v2.md`, `docs/checklists/*`, `raw-wiki-maps/*`.

## Verified Catalog Counts
| Metric | Count | Details |
| --- | ---: | --- |
| Chapters | **14** | 6 mapped, 8 linear |
| Total Items | **195** | **132** Collectibles + **63** Gear & Mods |
| Pin Links | **150 mapped** | 45 unpinned / linear / story-given |
| Map Pins | **145** | Includes 4 bundled multi-item pins |
| Map POIs | **81** | Strictly map-only reference layers |
| Achievements | **68** | 52 Base Game + 8 *Two Colonels* + 8 *Sam's Story* |
| Map / Icon PNGs | **6 / 20** | All valid local PNGs, 0 external URLs |

**Category Breakdown:** `diary` 91, `postcard` 21, `sheet_music` 9, `night_hunter_stash` 8, `side_item` 3, `base_weapon` 12, `weapon_upgrade` 29, `suit_upgrade` 22 (`13` Main Campaign + `9` *Sam's Story*).

**Per-Map Breakdown:** `the-volga` (34 pins, 33 POIs, 34/39 pinned), `yamantau` (10 pins, 0 POIs, 10/10 pinned), `the-caspian` (27 pins, 22 POIs, 28/34 pinned), `the-taiga` (28 pins, 15 POIs, 28/28 pinned), `the-dead-city` (10 pins, 2 POIs, 10/12 pinned), `vladivostok` (36 pins, 9 POIs, 40/44 pinned).

*(Estimated coordinates flagged for visual fine-tuning in Phase 5: 9 on Yamantau, 1 on Caspian `Giul's Mother's Photograph [838, 1352]`, 2 on Dead City, 5 on Taiga, 8 on Vladivostok diaries `#4`–`#11`.)*

## Verification Results
- `node scripts/generate-catalogs.mjs` — generated 195 aligned items and 6 region maps
- `node scripts/validate-data.mjs` — `=== PHASE 3 DATA INTEGRITY PASSED ===` (0 errors)
- `npx.cmd tsc --noEmit` — passed (0 errors)
- `npm.cmd run build` — passed cleanly (0 errors)
