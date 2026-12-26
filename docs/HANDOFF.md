# Aurora Field Dossier — Session Handoff

> **Read this file first** when resuming work or switching AI tools. It tracks the live state of the repository, key conventions, and the next phase to execute.

## Current Status
- **Completed & Committed:** Phase 0 (`docs/phases/phase-0-scaffold.md`)
- **Completed & Validated (Pending Commit):** Phase 1 (`docs/phases/phase-1-data-assets.md`)
- **Next Phase:** **Phase 2 — State Store, Profiles & Launcher Shell** (`[ARC-08]`)

**Standing Rule for All Future Phases:** At the end of every phase from Phase 2 onward, always create a new `docs/phases/phase-<N>-<slug>.md` changelog and update this `docs/HANDOFF.md` before finishing.

## Authoritative Specs
- `docs/project-blueprint.md` — Product vision, 3-tab scope, chapter coverage (`[SEC-03]`), map audit (`[SEC-04]`)
- `docs/project-architecture.md` — Architecture (`[ARC-01]`–`[ARC-03]`), TypeScript contracts (`[ARC-04]`), mechanics (`[ARC-05]`), UI/UX & motion tokens (`[ARC-06]`–`[ARC-07]`), phased roadmap (`[ARC-08]`)

## Tech Stack Snapshot
- **Desktop Shell:** Tauri v2 (Rust + Windows WebView2), frameless dark window (`decorations: false`, `#0E0F12`)
- **Frontend:** React 19, TypeScript (strict + `resolveJsonModule`), Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`)
- **Map & State:** Leaflet + React-Leaflet v5 (installed, unused until Phase 4), Zustand (installed, unused until Phase 2)
- **Icons & Fonts:** Lucide React + 20 local wiki PNG icons; offline `@fontsource/inter` & `@fontsource/jetbrains-mono`
- **Catalogs:** 100% static offline JSON (`14` chapters, `197` items, `152` pins incl. `16` bundled, `81` map-only POIs, `68` achievements, `6` map PNGs, `20` icon PNGs)

## Windows Environment & Commands
> **Note:** PowerShell ExecutionPolicy blocks `npm.ps1` / `npx.ps1`. Always use `npm.cmd` and `npx.cmd` in PowerShell.

| Task | Command |
| --- | --- |
| Browser dev preview | `npm.cmd run dev` (serves `http://localhost:1420`) |
| Native desktop window | `npm.cmd run tauri dev` |
| TypeScript check | `npx.cmd tsc --noEmit` (or `npm.cmd run typecheck`) |
| Production web build | `npm.cmd run build` |
| Rust compile check | `cargo build --manifest-path src-tauri/Cargo.toml` |
| Re-fetch wiki assets | `node scripts/extract-wiki-maps.mjs` *(requires outbound network)* |
| Regenerate JSON catalogs | `node scripts/generate-catalogs.mjs` |
| Validate catalog integrity | `node scripts/validate-data.mjs` |

## Repository Map
- `docs/` — Blueprint, architecture, `HANDOFF.md`, and `phases/phase-*.md` logs (keep blueprint & architecture untouched)
- `raw-wiki-maps/` — 6 saved Fandom wiki HTML sources (keep untouched)
- `scripts/` — `extract-wiki-maps.mjs`, `generate-catalogs.mjs`, `validate-data.mjs`
- `public/assets/` — `maps/` (6 valid PNGs), `icons/` (20 valid PNGs), `guides/` (reserved)
- `src/types/` — Exact `[ARC-04]` TypeScript contracts (`catalog.ts`, `map.ts`, `save.ts`, `index.ts`)
- `src/data/` — `chapters.json`, `items.json`, `achievements.json`, `maps/*.json`, typed barrel `index.ts`
- `src/styles/theme.css` — Tailwind v4 `@theme` + Metro Nixie CSS variables, glow/motion utilities
- `src/components/` — `TitleBar.tsx` (custom frameless chrome)
- `src/store/`, `src/services/`, `src/tabs/` — Empty scaffold folders (`.gitkeep`) ready for Phases 2–5
- `src-tauri/` — Tauri v2 Rust shell, `tauri.conf.json`, `capabilities/default.json`, generated icons

## Active Caveats & Review Items
- **Estimated Coordinates (Fine-Tune Visually in Phase 4):**
  - *Yamantau* (9 estimated): `yamantau.png` is an exterior Soviet topo map, not a bunker floorplan; pins are arranged north of verified Diary Page #1 (`[1021.06, 1634.83]`).
  - *The Dead City* (2 estimated): `Dusty Notebook` (`[1340, 1225]`), `Shopping List` (`[1380, 1310]`).
  - *Vladivostok* (8 estimated): Diaries `#4`–`#11` along NW→SE progression.
  - *The Taiga* (5 estimated): Helsing Crossbow/upgrades + Pirate Watchtower cache.
  - See exact tables in `docs/phases/phase-1-data-assets.md`.
- **Omitted Non-`PoiCategory` Landmarks (5):** `Radiation Zone` & `Krest's Railcar` (Volga), `Saul's Van`, `The False Baron`, & `Anna Meeting Spot` (Caspian) are excluded from `pois[]` to stay strictly within `[ARC-04]`'s 8-value `PoiCategory` union.
- **Fish Trinket Dual Spawn (NG+):** Two Volga pins (`volga-pin-102`, `volga-pin-103`) share one item ID (`volga-side-fish-trinket`).
- **Base Game Diary Total:** 71 entries (the *Librarian* achievement text says 70 and unlocks on collecting all 71).

## Next Phase Brief — Phase 2: State Store, Profiles & Launcher Shell
Deliverables from `[ARC-08]`:
1. `src/store/useProgressStore.ts` — Zustand store managing `profiles`, `activeProfileId`, per-run `obtainedItems`, global `unlockedAchievements`, `mapPrefs`, and `mapFocusTarget`.
2. `src/services/storageService.ts` — Auto-save persistence adapter (`localStorage` / Tauri AppData).
3. `src/services/backupService.ts` — Validated JSON Export & Import covering all profiles + global achievements.
4. `src/services/mapCoords.ts` — Centralized `[x, y]` (bottom-left) ↔ Leaflet `[y, x]` conversion helper.
5. Shared launcher shell components (`src/components/`): updated `TitleBar` (with centered global search pill, `ProfileSwitcher`, compact progress badge, Backup/Settings button), slim left `SidebarNav` (3 tabs + quick region shortcuts), `NixieProgressBar`, `CategoryPill`, `BackupModal`, and `ToastHost`.
6. Verification gate: creating/switching profiles persists across full restarts; Export/Import restores exact state cleanly.
