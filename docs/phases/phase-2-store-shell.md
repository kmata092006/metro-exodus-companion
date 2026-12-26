# Phase 2 — State Store, Profiles, Settings, Drag-Drop & Launcher Shell

**Status:** Completed & Verified (Ready to Commit)  
**Active Spec Reference:** `docs/project-architecture-v2.md` (`[ARC-02]`–`[ARC-08]`)  
*(Note: `docs/project-architecture.md` is kept strictly as a superseded v1 reference.)*

## Summary
Implemented the central Zustand v5 reactive state store with auto-save persistence, Playthrough Profiles, native Tauri v2 Export destination support (`@tauri-apps/plugin-dialog` + `@tauri-apps/plugin-fs`) configured via a new `SettingsModal`, fixed WebView2 HTML5 drag-and-drop JSON Import (`dragDropEnabled: false` + active Nixie glow dropzone), separated calm static layout panels (`.dossier-panel`) from interactive clickable cards (`.dossier-card-interactive`), and updated the launcher sidebar to lead with **Home** plus an expandable **Obtainables** nav item revealing **Collectibles** and **Gear & Mods** subtabs.

## Files Created / Modified
- **Tauri v2 Native Plugins & Config (`src-tauri/`)**
  - `src-tauri/Cargo.toml` — added `tauri-plugin-dialog = "2"` and `tauri-plugin-fs = "2"`.
  - `src-tauri/src/lib.rs` — registered `tauri_plugin_dialog::init()` and `tauri_plugin_fs::init()`.
  - `src-tauri/capabilities/default.json` — added `"dialog:allow-open"`, `"dialog:allow-save"`, `"fs:default"`, and scoped `"fs:allow-write-text-file"` (`allow: [{ "path": "**" }]`) for arbitrary user-chosen Windows export folders.
  - `src-tauri/tauri.conf.json` — set `"dragDropEnabled": false` on the main window so HTML5 drag-and-drop events reach WebView2 cleanly without Tauri swallowing them.
- **Types (`src/types/`)**
  - `src/types/save.ts` — added `ExportPrefs` (`exportFolder: string | null`, `rememberExportFolder: boolean`) to `UserProgressSave`.
- **Services (`src/services/`)**
  - `src/services/storageService.ts` — `localStorage`-backed `StateStorage` adapter (`STORAGE_KEY = 'aurora-field-dossier:progress:v1'`) connected to Zustand `persist` middleware.
  - `src/services/backupService.ts` — native Tauri Export (`exportProgressBackup`: direct silent write when `rememberExportFolder` + `exportFolder` are set, otherwise native Windows **Save As** dialog; Blob fallback outside Tauri), `pickExportFolder` (native folder picker), `DEFAULT_EXPORT_PREFS`, and strict `validateProgressBackup` (with backwards-compatible optional `exportPrefs` defaulting).
  - `src/services/mapCoords.ts` — centralized wiki `[x, y]` (bottom-left) ↔ Leaflet `[lat, lng] = [y, x]` and `getMapBounds` utilities ready for Phase 5.
- **Store (`src/store/`)**
  - `src/store/progressStats.ts` — pure completion calculators (`computePercent`, `computeObtainablesStats`, `computeObtainablesGroupCounts`, `computeAchievementsStats`).
  - `src/store/useProgressStore.ts` — Zustand v5 store persisted to `STORAGE_KEY` (`schemaVersion: 1`, default `"Run 1 — Ranger Hardcore"`). Supports `activeTab: 'home' | 'obtainables' | 'map' | 'achievements'` (default `'home'`), `obtainablesSubtab: 'all' | 'collectibles' | 'gear-mods'`, persisted `exportPrefs` with safe `merge` hydration for older saves, full profile CRUD (with Undo toast on Reset & last-profile delete guard), global `unlockedAchievements`, `mapPrefs`, `focusMapPin`, `jumpToRegionMap`, `importProgress`, and toast queue.
- **UI Components (`src/components/`)**
  - `src/components/SettingsModal.tsx` *(new)* — glassmorphic modal structured in extensible sections, housing **Backup Export Destination** with read-only monospace path box (`"Ask every time"` when unset), inline Clear (`X`) & **`Change...`** buttons (native Windows folder picker), and checkbox **"Save destination for future exports (don't ask every time)"**.
  - `src/components/TitleBar.tsx` — 48px frameless top bar with draggable emblem region, centered pill global search (deferred redesign in Phase 7), compact completion badge, `ProfileSwitcher` trigger, Backup button, **Settings gear button**, and native Minimize/Maximize-Restore/Close controls kept outside drag regions.
  - `src/components/BackupModal.tsx` — clean Export card showing subtle `Destination:` status line + `"Change in Settings"` link and exact saved-path toasts; fixed Import dropzone using a `dragDepthRef` counter with `onDragEnter`/`onDragOver`/`onDragLeave`/`onDrop` and glowing Nixie-amber dashed border + `"Drop JSON backup to preview"` prompt.
  - `src/components/SidebarNav.tsx` — slim 240px left rail with **Home** at top, expandable **Obtainables** nav item revealing animated nested **Collectibles** and **Gear & Mods** subtabs with live counts, **Interactive Map**, **Achievements**, Base Game | DLC quick-jump mapped region shortcuts, and Base/DLC `NixieProgressBar` summary footer.
  - `src/components/ProfileSwitcher.tsx`, `src/components/NixieProgressBar.tsx`, `src/components/CategoryPill.tsx`, `src/components/ToastHost.tsx`.
- **Styling & App Shell**
  - `src/styles/theme.css` — added calm static `.dossier-panel` (soft ambient shadow, zero hover border/lift), `.dossier-card-interactive` (lift + soft edge shadow + border highlight strictly for clickable cards/rows), smooth `.sidebar-subnav` CSS grid collapse animation, and modal/toast glassmorphism styles; updated `prefers-reduced-motion` overrides.
  - `src/App.tsx` — wired `SettingsModal`, switched all static major containers to `.dossier-panel` and smoke-test clickable rows to `.dossier-card-interactive`, and added clean placeholders for **Home** (Phase 4 Analytics + Artyom's Nixie Clock), **Obtainables** (`All` / `Collectibles` / `Gear & Mods`, Phase 3), **Interactive Map** (Phase 5), and **Achievements** (Phase 6).
- **Dependencies Added:** `@tauri-apps/plugin-dialog@^2`, `@tauri-apps/plugin-fs@^2` (`package.json`, `package-lock.json`).
- **Untouched:** `docs/project-blueprint.md`, `docs/project-architecture.md`, `docs/project-architecture-v2.md`, `raw-wiki-maps/*`, `src/data/*`.

## Key Architectural Decisions
- **Native Windows Export vs. Browser Fallback:** Uses `@tauri-apps/plugin-dialog` + `@tauri-apps/plugin-fs` inside Tauri (`metro-exodus-progress-YYYY-MM-DD.json`) and falls back gracefully to a browser Blob download during `npm run dev`.
- **Drag-and-Drop Compatibility:** Setting `"dragDropEnabled": false` in `tauri.conf.json` lets standard HTML5 drag-and-drop fire reliably in WebView2 so both native and browser dev share the same handler and glowing dropzone effect.
- **Static vs. Interactive Affordances:** Non-clickable major panels stay visually calm (`.dossier-panel`), reserving hover lift/highlight strictly for clickable cards/rows (`.dossier-card-interactive`).
- **Safe Hydration & Compatibility:** Added Zustand `persist` `merge` and optional `exportPrefs` backup validation so pre-settings saves and exported backups continue loading cleanly.

## Verification Results
- `npx.cmd tsc --noEmit` — passed (0 errors)
- `npm.cmd run build` — passed (`dist/` built cleanly in `1.93s`, 0 errors)
- `cargo build --manifest-path src-tauri/Cargo.toml` — passed (`Finished dev profile` in `2.42s`, 0 errors, 0 warnings)
- `npm.cmd run tauri dev` — launched frameless dark native Windows window cleanly
