# Aurora Field Dossier — Session Handoff

> **Read this file first** when resuming work or switching AI tools. It tracks the live state of the repository, authoritative specs, key conventions, and the next phase to execute.

## Current Status
- **Completed & Committed:** Phase 0–7 (all changelogs preserved in `docs/phases/phase-0` through `phase-7-v4`)
- **Completed & Validated (v1.0.0 + v2–v10 Polish):** Phase 8 ([phase-8-search-audit-packaging.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-search-audit-packaging.md) — `Ctrl+K` Global Command Palette, 100% offline/HCI audit, `.gitignore` `docs/temp/`, companion `resources/` folder, Windows NSIS installer) + v2 ([phase-8-v2-ui-and-bulk-delete.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-v2-ui-and-bulk-delete.md)) + v3 ([phase-8-v3-map-spiderfy-and-flashlight.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-v3-map-spiderfy-and-flashlight.md)) + v4 ([phase-8-v4-continuity-motion-and-modal-drag.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-v4-continuity-motion-and-modal-drag.md)) + v5 ([phase-8-v5-settings-tab-motion-and-selection.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-v5-settings-tab-motion-and-selection.md)) + v6 ([phase-8-v6-profile-lock-line-chart-and-motion.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-v6-profile-lock-line-chart-and-motion.md)) + v7 ([phase-8-v7-hover-polish-and-missable-height.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-v7-hover-polish-and-missable-height.md)) + v8 ([phase-8-v8-instant-crisp-hovers.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-v8-instant-crisp-hovers.md)) + v9 ([phase-8-v9-clean-highlight-hovers.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-v9-clean-highlight-hovers.md)) + v10 Smart-Flipping Difficulty Dropdown & `Full Effects` Hover Perf ([phase-8-v10-dropdown-flip-and-full-effects-perf.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-v10-dropdown-flip-and-full-effects-perf.md))
- **Completed & Validated (`v1.0.1`):** Achievements Overhaul & Version Bump ([v1.0.1-achievements-overhaul.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/v1.0.1-achievements-overhaul.md) — exact `#01`–`#68` Steam order, 58 Standard + 10 Hidden, 7 inline progress counters, inline personal notes, Obtainables-aligned filters/headers, `v1.0.1` bump, dynamic README badge)
- **Completed & Built (`v1.1.0`):** Custom Dark NSIS Installer & Asset Optimization ([v1.1.0-custom-installer-and-assets.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/v1.1.0-custom-installer-and-assets.md) — custom dark `installer.nsi` preserving Tauri v2 updater compatibility, `sidebar.bmp`/`header.bmp` branding, `DwmSetWindowAttribute` dark title bar, WebP map conversion `-86.1%`, DSEG font pruned to single `5.18 kB` `.woff2`, `10.46 MiB` NSIS installer `-81.3%` vs `v1.0.1`)
- **Completed & Built (`v1.1.1`):** Settings Polish & Filter Persistence ([v1.1.1-settings-polish.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/v1.1.1-settings-polish.md) — `preserveFilters` setting for Obtainables + Map pins, stable window-responsive `SettingsModal`, `10.46 MiB` NSIS installer)
- **Completed & Built (`v1.1.2`):** Achievement Filter Persistence, Map Pin Notes & Deep-Links ([v1.1.2-map-cards-and-filters.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/v1.1.2-map-cards-and-filters.md) — extended `preserveFilters` to Achievements, inline synced notes on Map Pin popups, `See on Collectibles` / `See on Gear & Mods` deep-links with auto-filter-clear + scroll + highlight, `10.47 MiB` NSIS installer; Section 4 pin swaps deferred)
- **Next:** Inspect & test `v1.1.2` installer/app, optionally apply Section 4 map pin swaps in a follow-up patch, then commit & tag `v1.1.2` (planned `v1.2.0`: built-in Tauri auto-updater)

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
| Phase 7 | Final Polish Wishlist (Settings, Onboarding/Locks, Home Upgrades) | Done & Committed (v1–v4) |
| **Phase 8** | **Global Search Command Palette, Offline/HCI Audit & Windows NSIS Packaging** | **Done (v1–v10)** |
| **v1.0.1** | **Achievements Steam Catalog Sync, Hybrid Layout, Counters/Notes & Version Bump** | **Done** |
| **v1.1.0** | **Custom Dark NSIS Installer, WebP Map Conversion & DSEG Font Pruning** | **Done & Built (`10.46 MiB`)** |
| **v1.1.1** | **Filter Persistence Setting & Stable Window-Responsive Settings Modal** | **Done & Built (`10.46 MiB`)** |
| **v1.1.2** | **Achievement Filter Persistence, Map Pin Notes & Deep-Links** | **Done & Built (`10.47 MiB`)** |

## Tech Stack Snapshot
- **Desktop Shell:** Tauri v2 (Rust + Windows WebView2), frameless dark window (`decorations: false`, `dragDropEnabled: false`, `#0E0F12`), plugins: `@tauri-apps/plugin-dialog` + `@tauri-apps/plugin-fs`
- **Frontend:** React 19, TypeScript (strict + `resolveJsonModule`), Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`)
- **State & Persistence:** Zustand v5 (`persist` middleware backed by `localStorage` in `src/services/storageService.ts`), native Windows Save As / remembered folder export & drag-and-drop JSON import (`src/services/backupService.ts`), per-profile `obtainedItems` + `itemNotes`
- **Map:** Leaflet + React-Leaflet v5 (installed, `src/services/mapCoords.ts` ready; canvas built in Phase 5)
- **Icons & Fonts:** Lucide React + 20 local wiki PNG icons; offline `@fontsource/inter`, `@fontsource/jetbrains-mono`, and single `DSEG7Classic-Regular.woff2` (`5.18 kB`)
- **Catalogs:** 100% static offline JSON (`14` chapters, **`195` items** = `132` Collectibles + `63` Gear & Mods, `150` mapped pin links, `145` map pins incl. `4` bundled, `81` map-only POIs, `68` achievements, `6` map WebPs, `20` icon PNGs)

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
- `public/assets/` — `maps/` (6 valid WebPs, `7.19 MiB`), `icons/` (20 valid PNGs), `guides/` (reserved)
- `src/types/` — TypeScript contracts (`catalog.ts`, `map.ts`, `save.ts` incl. `ExportPrefs` & `itemNotes`, `index.ts`)
- `src/data/` — `chapters.json`, `items.json` (195 aligned items), `achievements.json`, `maps/*.json`, typed barrel `index.ts`
- `src/services/` — `storageService.ts`, `backupService.ts` (native dialog/fs export + drag-drop validated import), `autostartService.ts` (Tauri autostart wrapper), `mapCoords.ts`, `storefrontSync.ts` (Steam / Epic placeholder interface)
- `src/hooks/` — `useReducedMotion.ts` (in-app override + OS `prefers-reduced-motion`)
- `src/store/` — `useProgressStore.ts` (`activeTab`, `obtainablesSubtab`, `pendingObtainablesChapter`, `exportPrefs`, `appSettings`, `setItemNote`, `resetItemsByIds`, `resetAllAchievements`, `cycleProfileLock`, `resetAllData`, profiles, global achievements), `progressStats.ts` (incl. category breakdown, chapter analytics, missables stats, achievements breakdown)
- `src/components/` — `TitleBar.tsx` (incl. `Ctrl+K` trigger & floating `z-[70]` window controls), `CommandPalette.tsx`, `SidebarNav.tsx`, `ProfileSwitcher.tsx` (incl. `OnboardingProfileModal`), `DifficultySelect.tsx`, `ProfileLockIcon.tsx`, `SettingsModal.tsx` (5 grouped sections + Danger Zone), `BackupModal.tsx`, `NixieProgressBar.tsx`, `NixieClock.tsx` (12h/24h + reactive blue LED), `CategoryPill.tsx`, `ToastHost.tsx`
- `src-tauri/resources/` — `docs/README.txt`, `guides/README.txt` (bundled alongside `data/*.json` into installed `resources/`)
- `src/tabs/AchievementsTab/` — `index.tsx`, `AchievementRow.tsx`
- `src/tabs/HomeTab/` — `index.tsx`, `CategoryBreakdownCard.tsx`, `ChapterProgressChart.tsx`, `ReadinessInsightsCard.tsx`
- `src/tabs/InteractiveMapTab/` — `index.tsx`, `MapCanvas.tsx`, `MapRegionHeader.tsx`, `MapControlsDrawer.tsx`, `PinPopupContent.tsx`, `PoiPopupContent.tsx`, `mapIcons.ts`
- `src/tabs/ObtainablesTab/` — `index.tsx`, `OverallObtainablesView.tsx`, `CollectiblesSubtabView.tsx`, `GearModsSubtabView.tsx`, `ObtainableRow.tsx`, `ScopedResetModal.tsx`, `copySummary.ts`
- `src/styles/theme.css` — Tailwind v4 `@theme`, calm `.dossier-panel` vs. `.dossier-card-interactive`, `.sidebar-subnav`, Nixie-glow & pill tokens
- `src-tauri/` — Tauri v2 Rust shell, `tauri.conf.json` (`dragDropEnabled: false`, custom NSIS branding/template), `nsis/` (`installer.nsi`, `sidebar.bmp`, `header.bmp`), `capabilities/default.json` (`dialog` + scoped `fs`), `dialog`/`fs` plugin registration, generated icons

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

## v1.1.2 Release Artifacts & Post-v1.1 Roadmap
- **Windows NSIS Installer:** `src-tauri/target/release/bundle/nsis/Aurora Field Dossier_1.1.2_x64-setup.exe` (`10.47 MiB`)
- **Release Executable:** `src-tauri/target/release/metro-exodus-companion.exe` (`18.44 MiB`, down from `64.06 MiB` in `v1.0.0` — `-71.2%`)
- **Post-v1.1 Ideas (Optional Future Work):**
  - Populate local offline item & map pin screenshot guides under `resources/guides/`.
  - Wire Steamworks / Epic Games Store connectors into `src/services/storefrontSync.ts`.
  - Optional fine-tuning of estimated coordinates on Yamantau, Taiga, Vladivostok, Caspian, and Dead City.
