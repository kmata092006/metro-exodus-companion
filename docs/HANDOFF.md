# Aurora Field Dossier — Session Handoff

> **Read this file first** when resuming work or switching AI tools. It tracks the live state of the repository, authoritative specs, key conventions, and the next phase to execute.

## Current Status
- **Completed & Committed:** Phase 0 (`docs/phases/phase-0-scaffold.md`), Phase 1 (`docs/phases/phase-1-data-assets.md`), Phase 2 (`docs/phases/phase-2-store-shell.md`), Phase 3 (`docs/phases/phase-3-obtainables.md`, `v2`, `v3`, `v4`)
- **Completed & Validated (Pending Commit):** Phase 4 ([phase-4-home-analytics.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-4-home-analytics.md) — Home Analytics Dashboard, Artyom's Nixie-Watch Clock, **plus leftover Phase 3 tweak**: plain italicized muted `Note: <text>` display in `ObtainableRow.tsx`) + v2 Nixie Clock Redesign ([phase-4-v2-nixie-clock-redesign.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-4-v2-nixie-clock-redesign.md)) + v3 Dashboard Card Alignment ([phase-4-v3-dashboard-card-alignment.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-4-v3-dashboard-card-alignment.md))
- **Next Phase:** **Phase 5 — Standalone Interactive Map** (`[ARC-08]` in `project-architecture-v2.md`)

**Standing Rules for All Future Phases:**
- At the end of every phase, always create/update `docs/phases/phase-<N>-<slug>.md` with a detailed changelog and refresh this `docs/HANDOFF.md` before finishing.
- **Standing Phase Versioning Rule:** Whenever an existing phase is tweaked after completion, never overwrite the original `phase-<N>-<slug>.md` or prior `phase-<N>-v<M>-<slug>.md` file — always create a new file incrementing the version number (`phase-<N>-v<M+1>-<slug>.md`) and link it in `docs/HANDOFF.md`.

## Authoritative Specs
- **`docs/project-architecture-v2.md`** — **ACTIVE** system architecture, folder structure, data contracts, UI/UX & motion specs, and **8-phase roadmap (Phase 0–Phase 7)**.
- `docs/project-blueprint.md` — Product vision, content coverage (`[SEC-03]`), and map data audit (`[SEC-04]`).
- `docs/checklists/` — Reference standalone HTML checklists (`Collectibles` 132 & `Gear/Mods` 63).
- ~~`docs/project-architecture.md`~~ — *Superseded v1 reference (kept for history; follow v2 for all new work).*

## Updated 8-Phase Roadmap (`project-architecture-v2.md`)
| Phase | Focus | Status |
| --- | --- | --- |
| Phase 0 | Tauri v2 & Workspace Scaffold | Done & Committed |
| Phase 1 | Data Extraction, Cleanup & Local Assets | Done & Committed |
| Phase 2 | State Store, Profiles, Settings, Drag-Drop & Launcher Shell | Done & Committed |
| Phase 3 | Obtainables Tab (Overall + Collectibles & Gear/Mods Subtabs) | Done & Committed (v1–v4; note pill tweak completed in Phase 4) |
| Phase 4 | Home Tab (Analytics Dashboard & Artyom's Nixie-Watch Clock) | Done & Validated (Pending Commit) |
| **Phase 5** | **Standalone Interactive Map (`L.CRS.Simple`, bundled pins, POI drawer)** | **Next** |
| Phase 6 | Achievements Tracker (Global 68 achievements + filter pills) | Pending |
| Phase 7 | Global Search Redesign, HCI/Offline Audit & Windows Packaging | Pending |

## Tech Stack Snapshot
- **Desktop Shell:** Tauri v2 (Rust + Windows WebView2), frameless dark window (`decorations: false`, `dragDropEnabled: false`, `#0E0F12`), plugins: `@tauri-apps/plugin-dialog` + `@tauri-apps/plugin-fs`
- **Frontend:** React 19, TypeScript (strict + `resolveJsonModule`), Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`)
- **State & Persistence:** Zustand v5 (`persist` middleware backed by `localStorage` in `src/services/storageService.ts`), native Windows Save As / remembered folder export & drag-and-drop JSON import (`src/services/backupService.ts`), per-profile `obtainedItems` + `itemNotes`
- **Map:** Leaflet + React-Leaflet v5 (installed, `src/services/mapCoords.ts` ready; canvas built in Phase 5)
- **Icons & Fonts:** Lucide React + 20 local wiki PNG icons; offline `@fontsource/inter` & `@fontsource/jetbrains-mono`
- **Catalogs:** 100% static offline JSON (`14` chapters, **`195` items** = `132` Collectibles + `63` Gear & Mods, `150` mapped pin links, `145` map pins incl. `4` bundled, `81` map-only POIs, `68` achievements, `6` map PNGs, `20` icon PNGs)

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
- `docs/` — Blueprint, `project-architecture-v2.md` (active), `project-architecture.md` (superseded v1), `checklists/`, `HANDOFF.md`, and `phases/phase-*.md`
- `raw-wiki-maps/` — 6 saved Fandom wiki HTML sources (keep untouched)
- `scripts/` — `extract-wiki-maps.mjs`, `generate-catalogs.mjs`, `validate-data.mjs`
- `public/assets/` — `maps/` (6 valid PNGs), `icons/` (20 valid PNGs), `guides/` (reserved)
- `src/types/` — TypeScript contracts (`catalog.ts`, `map.ts`, `save.ts` incl. `ExportPrefs` & `itemNotes`, `index.ts`)
- `src/data/` — `chapters.json`, `items.json` (195 aligned items), `achievements.json`, `maps/*.json`, typed barrel `index.ts`
- `src/services/` — `storageService.ts`, `backupService.ts` (native dialog/fs export + drag-drop validated import), `mapCoords.ts`
- `src/store/` — `useProgressStore.ts` (`activeTab`, `obtainablesSubtab`, `pendingObtainablesChapter`, `exportPrefs`, `setItemNote`, `resetItemsByIds`, profiles, global achievements), `progressStats.ts` (incl. category breakdown, chapter analytics, missables stats)
- `src/components/` — `TitleBar.tsx` (search bar temporarily hidden until Phase 7), `SidebarNav.tsx`, `ProfileSwitcher.tsx`, `SettingsModal.tsx`, `BackupModal.tsx`, `NixieProgressBar.tsx`, `NixieClock.tsx`, `CategoryPill.tsx`, `ToastHost.tsx`
- `src/tabs/HomeTab/` — `index.tsx`, `CategoryBreakdownCard.tsx`, `ChapterProgressChart.tsx`, `ReadinessInsightsCard.tsx`
- `src/tabs/ObtainablesTab/` — `index.tsx`, `OverallObtainablesView.tsx`, `CollectiblesSubtabView.tsx`, `GearModsSubtabView.tsx`, `ObtainableRow.tsx`, `ScopedResetModal.tsx`, `copySummary.ts`
- `src/styles/theme.css` — Tailwind v4 `@theme`, calm `.dossier-panel` vs. `.dossier-card-interactive`, `.sidebar-subnav`, Nixie-glow & pill tokens
- `src-tauri/` — Tauri v2 Rust shell, `tauri.conf.json` (`dragDropEnabled: false`), `capabilities/default.json` (`dialog` + scoped `fs`), `dialog`/`fs` plugin registration, generated icons

## Active Caveats & Review Items
- **Top-Bar Search Hidden Until Phase 7:** `TitleBar.tsx` no longer renders the global search input so it doesn't clash with in-page search bars inside `ObtainablesTab`; redesign deferred to Phase 7.
- **Estimated Coordinates (Fine-Tune Visually in Phase 5):**
  - *Yamantau* (9 estimated): `yamantau.png` is an exterior Soviet topo map, not a bunker floorplan; pins are arranged north of verified Diary Page #1 (`[1021.06, 1634.83]`).
  - *The Caspian* (1 estimated): `Giul's Mother's Photograph` (`[838, 1352]`).
  - *The Dead City* (2 estimated): `Dusty Notebook` (`[1340, 1225]`), `Shipping List` (`[1380, 1310]`).
  - *Vladivostok* (8 estimated): Diaries `#4`–`#11` along NW→SE progression.
  - *The Taiga* (5 estimated): Helsing Crossbow + 4 Helsing upgrades.
- **Omitted Non-`PoiCategory` Landmarks (5):** `Radiation Zone` & `Krest's Railcar` (Volga), `Saul's Van`, `The False Baron`, & `Anna Meeting Spot` (Caspian) are excluded from `pois[]`.
- **Map Focus Handoff Tested in Placeholder:** Clicking `"Locate on Map"` on any pinned Obtainable jumps to `activeTab: 'map'` and displays the received target banner inside the Phase 5 placeholder.

## Next Phase Brief — Phase 5: Standalone Interactive Map
Deliverables from `project-architecture-v2.md` (`[ARC-08]`):
1. Build `src/tabs/InteractiveMapTab/` using Leaflet + React-Leaflet with `L.CRS.Simple` and `src/services/mapCoords.ts`.
2. Add **Base Game | DLC** pill divider, linear-chapter advisory banner, collapsible right POI/inspector drawer, bundled multi-item pin popups (`x/y` rollups), and **Locate on Map** `flyTo` + radar pulse animation consuming `mapFocusTarget`.
3. Two-way sync between Obtainables and Map pins updates instantaneously; POI toggles never affect Tab 1 totals; fine-tune estimated coordinates visually across all 6 maps (`volga`, `yamantau`, `caspian`, `taiga`, `dead-city`, `vladivostok`).
