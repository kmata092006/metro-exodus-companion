# Aurora Field Dossier — Session Handoff

> **Read this file first** when resuming work or switching AI tools. It tracks the live state of the repository, authoritative specs, key conventions, and the next phase to execute.

## Current Status
- **Completed & Committed:** Phase 0 (`docs/phases/phase-0-scaffold.md`), Phase 1 (`docs/phases/phase-1-data-assets.md`)
- **Completed & Validated (Pending Commit):** Phase 2 + Polish (`docs/phases/phase-2-store-shell.md`)
- **Next Phase:** **Phase 3 — Obtainables Tab (Overall + Collectibles & Gear/Mods Subtabs)** (`[ARC-08]` in `project-architecture-v2.md`)

**Standing Rule for All Future Phases:** At the end of every phase, always create/update `docs/phases/phase-<N>-<slug>.md` with a detailed changelog and refresh this `docs/HANDOFF.md` before finishing.

## Authoritative Specs
- **`docs/project-architecture-v2.md`** — **ACTIVE** system architecture, folder structure, data contracts, UI/UX & motion specs, and **8-phase roadmap (Phase 0–Phase 7)**.
- `docs/project-blueprint.md` — Product vision, content coverage (`[SEC-03]`), and map data audit (`[SEC-04]`).
- ~~`docs/project-architecture.md`~~ — *Superseded v1 reference (kept for history; follow v2 for all new work).*

## Updated 8-Phase Roadmap (`project-architecture-v2.md`)
| Phase | Focus | Status |
| --- | --- | --- |
| Phase 0 | Tauri v2 & Workspace Scaffold | Done & Committed |
| Phase 1 | Data Extraction, Cleanup & Local Assets | Done & Committed |
| Phase 2 | State Store, Profiles, Settings, Drag-Drop & Launcher Shell | Done & Validated (Pending Commit) |
| **Phase 3** | **Obtainables Tab (Overall + Collectibles & Gear/Mods Subtabs)** | **Next** |
| Phase 4 | Home Tab (Analytics Dashboard & Artyom's Nixie-Watch Clock) | Pending |
| Phase 5 | Standalone Interactive Map (`L.CRS.Simple`, bundled pins, POI drawer) | Pending |
| Phase 6 | Achievements Tracker (Global 68 achievements + filter pills) | Pending |
| Phase 7 | Global Search Redesign, HCI/Offline Audit & Windows Packaging | Pending |

## Tech Stack Snapshot
- **Desktop Shell:** Tauri v2 (Rust + Windows WebView2), frameless dark window (`decorations: false`, `dragDropEnabled: false`, `#0E0F12`), plugins: `@tauri-apps/plugin-dialog` + `@tauri-apps/plugin-fs`
- **Frontend:** React 19, TypeScript (strict + `resolveJsonModule`), Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`)
- **State & Persistence:** Zustand v5 (`persist` middleware backed by `localStorage` in `src/services/storageService.ts`), native Windows Save As / remembered folder export & drag-and-drop JSON import (`src/services/backupService.ts`)
- **Map:** Leaflet + React-Leaflet v5 (installed, `src/services/mapCoords.ts` ready; canvas built in Phase 5)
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
- `docs/` — Blueprint, `project-architecture-v2.md` (active), `project-architecture.md` (superseded v1), `HANDOFF.md`, and `phases/phase-*.md`
- `raw-wiki-maps/` — 6 saved Fandom wiki HTML sources (keep untouched)
- `scripts/` — `extract-wiki-maps.mjs`, `generate-catalogs.mjs`, `validate-data.mjs`
- `public/assets/` — `maps/` (6 valid PNGs), `icons/` (20 valid PNGs), `guides/` (reserved)
- `src/types/` — TypeScript contracts (`catalog.ts`, `map.ts`, `save.ts` incl. `ExportPrefs`, `index.ts`)
- `src/data/` — `chapters.json`, `items.json`, `achievements.json`, `maps/*.json`, typed barrel `index.ts`
- `src/services/` — `storageService.ts`, `backupService.ts` (native dialog/fs export + drag-drop validated import), `mapCoords.ts`
- `src/store/` — `useProgressStore.ts` (`activeTab`, `obtainablesSubtab`, `exportPrefs`, profiles, global achievements), `progressStats.ts`
- `src/components/` — `TitleBar.tsx`, `SidebarNav.tsx` (Home + expandable Obtainables), `ProfileSwitcher.tsx`, `SettingsModal.tsx`, `BackupModal.tsx`, `NixieProgressBar.tsx`, `CategoryPill.tsx`, `ToastHost.tsx`
- `src/styles/theme.css` — Tailwind v4 `@theme`, calm `.dossier-panel` vs. `.dossier-card-interactive`, `.sidebar-subnav`, Nixie-glow & glassmorphic modal/toast tokens
- `src/tabs/` — Empty scaffold folder (`.gitkeep`) ready for Phases 3–6
- `src-tauri/` — Tauri v2 Rust shell, `tauri.conf.json` (`dragDropEnabled: false`), `capabilities/default.json` (`dialog` + scoped `fs`), `dialog`/`fs` plugin registration, generated icons

## Active Caveats & Review Items
- **Temporary Smoke Test in `src/App.tsx`:** Home placeholder includes a small 4-item State & Persistence Smoke Test strip; remove it when Phase 3/4 views replace the placeholders.
- **Global Search Redesign Deferred to Phase 7:** Leave the top-bar search input as-is until all 4 tabs are complete.
- **Save Schema Migration Note (`v1` → `v2`):** `project-architecture-v2.md` introduces optional `itemNotes` per `PlaythroughProfile` and expanded item categories/fields (`night_hunter_stash`, `base_weapon`, `slot`, `tag`, `locationHint`) to align during Phase 3.
- **Estimated Coordinates (Fine-Tune Visually in Phase 5):**
  - *Yamantau* (9 estimated): `yamantau.png` is an exterior Soviet topo map, not a bunker floorplan; pins are arranged north of verified Diary Page #1 (`[1021.06, 1634.83]`).
  - *The Dead City* (2 estimated): `Dusty Notebook` (`[1340, 1225]`), `Shopping List` (`[1380, 1310]`).
  - *Vladivostok* (8 estimated): Diaries `#4`–`#11` along NW→SE progression.
  - *The Taiga* (5 estimated): Helsing Crossbow/upgrades + Pirate Watchtower cache.
  - See exact tables in `docs/phases/phase-1-data-assets.md`.
- **Omitted Non-`PoiCategory` Landmarks (5):** `Radiation Zone` & `Krest's Railcar` (Volga), `Saul's Van`, `The False Baron`, & `Anna Meeting Spot` (Caspian) are excluded from `pois[]`.
- **Fish Trinket Dual Spawn (NG+):** Two Volga pins (`volga-pin-102`, `volga-pin-103`) share one item ID (`volga-side-fish-trinket`).
- **Base Game Diary Total:** 71 entries (the *Librarian* achievement text says 70 and unlocks on collecting all 71).

## Next Phase Brief — Phase 3: Obtainables Tab (Overall + Collectibles & Gear/Mods Subtabs)
Deliverables from `project-architecture-v2.md` (`[ARC-08]`):
1. Align catalog metadata/notes with standalone Collectibles & Gear/Mods checklists while preserving map pin links and bidirectional integrity.
2. Build `src/tabs/ObtainablesTab/` covering:
   - **Overall Obtainables view** with cascading **All / Collectibles / Gear & Mods** top selector + secondary filters + status (*All / Obtained / Remaining*).
   - **Collectibles subtab** with overall progress bar, 4-card breakdown (*Diaries, Postcards, Sheet Music, Stashes & Crew*), Chapter/DLC pills, Collectible Type pills, achievement/missable tags, and inline per-profile `+ Note` editing.
   - **Gear & Mods subtab** with overall progress bar, 4-card breakdown (*Main Suit & Utility, Base Weapons, Key & Rare Mods, Sam's Story Suit*), Gear Category pills, Chapter/DLC pills, weapon/slot badges, and inline notes.
3. **"Locate on Map"** action buttons calling `focusMapPin(mapId, pinId)` for mapped items.
4. Verification gate: all filters, subtabs, and per-profile notes work cleanly; toggling an item anywhere stays 100% synchronized.
