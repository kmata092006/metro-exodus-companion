# Aurora Field Dossier — Session Handoff

> **Read this file first** when resuming work or switching AI tools. It tracks the live state of the repository, authoritative specs, key conventions, and the next phase to execute.

## Current Status
- **Completed & Committed:** Phase 0 (`docs/phases/phase-0-scaffold.md`), Phase 1 (`docs/phases/phase-1-data-assets.md`), Phase 2 (`docs/phases/phase-2-store-shell.md`), Phase 3 (`docs/phases/phase-3-obtainables.md`, `v2`, `v3`, `v4`), Phase 4 (`docs/phases/phase-4-home-analytics.md`, `v2`, `v3`), Phase 5 (`docs/phases/phase-5-interactive-map.md`, `v2`), Phase 6 (`docs/phases/phase-6-achievements.md`, `v2`)
- **Completed & Validated (Pending Commit):** Phase 7 ([phase-7-final-polish.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-7-final-polish.md) — Grouped Settings overhaul + `autostart`, Backup ↔ Settings routing, Profile Onboarding & 3-State Canva locks, Home cursor spotlight + reactive Nixie LED, responsive Pie/Donut/Bar/Radial charts, scrollable Missables) + v2 ([phase-7-v2-polish-fixes.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-7-v2-polish-fixes.md)) + v3 ([phase-7-v3-titlebar-window-controls.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-7-v3-titlebar-window-controls.md)) + v4 Floating Window Controls & White Flashlight ([phase-7-v4-window-controls-and-flashlight.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-7-v4-window-controls-and-flashlight.md))
- **Next Phase:** **Phase 8 — Global Search Redesign, Offline/HCI Audit & Windows NSIS Installer Packaging**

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
| Phase 4 | Home Tab (Analytics Dashboard & Artyom's Nixie-Watch Clock) | Done & Committed (v1–v3) |
| Phase 5 | Standalone Interactive Map (`L.CRS.Simple`, bundled pins, POI drawer) | Done & Committed (v1–v2) |
| Phase 6 | Achievements Tracker (Global 68 achievements + filter pills) | Done & Committed (v1–v2) |
| Phase 7 | Final Polish Wishlist (Settings, Onboarding/Locks, Home Upgrades) | Done & Validated (Pending Commit) |
| **Phase 8** | **Global Search Redesign, Offline/HCI Audit & Windows Packaging** | **Next** |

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
- `src/services/` — `storageService.ts`, `backupService.ts` (native dialog/fs export + drag-drop validated import), `autostartService.ts` (Tauri autostart wrapper), `mapCoords.ts`, `storefrontSync.ts` (Steam / Epic placeholder interface)
- `src/hooks/` — `useReducedMotion.ts` (in-app override + OS `prefers-reduced-motion`)
- `src/store/` — `useProgressStore.ts` (`activeTab`, `obtainablesSubtab`, `pendingObtainablesChapter`, `exportPrefs`, `appSettings`, `setItemNote`, `resetItemsByIds`, `resetAllAchievements`, `cycleProfileLock`, `resetAllData`, profiles, global achievements), `progressStats.ts` (incl. category breakdown, chapter analytics, missables stats, achievements breakdown)
- `src/components/` — `TitleBar.tsx` (search bar hidden until Phase 8), `SidebarNav.tsx`, `ProfileSwitcher.tsx` (incl. `OnboardingProfileModal`), `DifficultySelect.tsx`, `ProfileLockIcon.tsx`, `SettingsModal.tsx` (5 grouped sections + Danger Zone), `BackupModal.tsx`, `NixieProgressBar.tsx`, `NixieClock.tsx` (12h/24h + reactive blue LED), `CategoryPill.tsx`, `ToastHost.tsx`
- `src/tabs/AchievementsTab/` — `index.tsx`, `AchievementRow.tsx`
- `src/tabs/HomeTab/` — `index.tsx`, `CategoryBreakdownCard.tsx`, `ChapterProgressChart.tsx`, `ReadinessInsightsCard.tsx`
- `src/tabs/InteractiveMapTab/` — `index.tsx`, `MapCanvas.tsx`, `MapRegionHeader.tsx`, `MapControlsDrawer.tsx`, `PinPopupContent.tsx`, `PoiPopupContent.tsx`, `mapIcons.ts`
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

## Next Phase Brief — Phase 8: Global Search Redesign, Offline/HCI Audit & Windows NSIS Installer Packaging
1. Redesign the top-bar Global Search in `TitleBar.tsx` around the completed 4-tab app shell (cross-searching Obtainables, Map Pins, and Achievements with direct jump routing).
2. Run full WCAG AA contrast, keyboard navigation, `rem` scaling, and `prefers-reduced-motion` audit.
3. Verify 100% offline operation and build native Windows `.exe` / `.msi` installer via `npm run tauri build`.
