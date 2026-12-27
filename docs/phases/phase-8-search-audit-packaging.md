# Phase 8 — Global Search Command Palette, Offline/HCI Audit & Windows NSIS Packaging (v1.0.0)

> **Scope:** Executes `docs/temp/phase_8_prompt_for_grav.md` to ship the **Aurora Field Dossier v1.0.0** release. Prior Phase 0–7 changelog files remain untouched per the Standing Phase Versioning Rule.

## Summary of Changes

### 1. Global Search Redesign — Command Palette (`Ctrl+K`)
- **[src/components/CommandPalette.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/components/CommandPalette.tsx):**
  - Full-window `fixed inset-0 z-50` blurred modal backdrop so the entire shell & `TitleBar` blur cleanly while the 3 floating window controls (`z-[70]`) stay crisp and accessible on top.
  - Auto-focused input with clear button, `ESC` badge, and full keyboard navigation (`ArrowUp` / `ArrowDown` with `scrollIntoView`, `Enter` to jump, `Escape` to close).
  - Unified 100% offline search across:
    - **Quick Actions (9):** Home, Obtainables, Collectibles, Gear & Mods, Interactive Map, Achievements, Playthrough Profiles, Portable Save Backups, App Settings.
    - **Interactive Maps (6 regions):** Shows live mapped `X/Y` completion; selecting jumps straight to that region map.
    - **Obtainables (195 items):** Searches name, chapter, category, slot, weapon, tag, description, and active profile's personal `Note:`. Mapped items include an inline **Map** button calling `focusMapPin`.
    - **Achievements (68 items):** Searches title, location, tags, and description (respecting `defaultMaskHidden` so locked hidden achievement spoilers never leak via search text or previews).
    - **Reference POIs (81 POIs):** Searches POI name, category label, region name, and description; selecting jumps directly to that region map.
- **[src/store/useProgressStore.ts](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/store/useProgressStore.ts), [OverallObtainablesView.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/ObtainablesTab/OverallObtainablesView.tsx), [AchievementsTab/index.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/AchievementsTab/index.tsx):**
  - Added ephemeral `pendingObtainablesSearch` / `pendingAchievementsSearch` state and `openObtainablesWithSearch` / `openAchievementsWithSearch` actions so selecting any item or achievement routes cleanly and pre-filters that view.
- **[src/components/TitleBar.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/components/TitleBar.tsx), [src/App.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/App.tsx):**
  - Added a compact `Search… Ctrl K` pill trigger in `TitleBar` (disabled during fresh onboarding) and bound global `Ctrl+K` / `Cmd+K` shortcut in `App.tsx`, mutually exclusive with other open modals.

### 2. 100% Offline, Repository Hygiene & HCI Audit
- Added `docs/temp/` to [`.gitignore`](file:///c:/Programming/projects/app-dev/metro-exodus-companion/.gitignore) so local scratch prompts and wishlists stay local and out of Git / releases.
- Verified **0 external runtime network URLs** across `src/`, `index.html`, and the built `dist/` bundle (no Google Fonts, CDN scripts, remote map tiles, or remote icons).
- Verified `node scripts/validate-data.mjs` (14 chapters, 195 items, 150 mapped pin links, 145 map pins, 81 POIs, 68 achievements, 6 map PNGs, 20 icon PNGs), `npx.cmd tsc --noEmit`, and `npm.cmd run build` all pass with **0 errors**.
- Confirmed focus-visible rings, keyboard navigation (`Ctrl+K`, arrows, `Enter`, `Space`, `Escape`), WCAG AA contrast tokens, and `reduceMotion` (`system` vs `always`) overrides across Home, Interactive Map, and Modals.

### 3. Windows NSIS Installer & Companion `resources/` Folder (`v1.0.0`)
- Bumped version to **`1.0.0`** in [package.json](file:///c:/Programming/projects/app-dev/metro-exodus-companion/package.json), [src-tauri/Cargo.toml](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src-tauri/Cargo.toml), and [src-tauri/tauri.conf.json](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src-tauri/tauri.conf.json).
- Configured `src-tauri/tauri.conf.json`:
  - `productName`: `"Aurora Field Dossier"`
  - `identifier`: `"com.aurora.metro-exodus-companion"`
  - `bundle.targets`: `["nsis"]`
  - `bundle.windows.nsis`: `{ "installMode": "both", "displayLanguageSelector": false }` (enables per-user / all-users choice, customizable destination folder via `Browse...`, Start Menu/Desktop shortcuts, and clean `uninstall.exe`).
  - `bundle.resources`: packages reference catalogs & guides cleanly beside the launcher:
    - `resources/data/chapters.json`, `items.json`, `achievements.json`, `maps/*.json`
    - `resources/docs/README.txt`
    - `resources/guides/README.txt`
  - Confirmed `docs/temp/` and `raw-wiki-maps/` are **not** present inside `src-tauri/target/release/resources/`.

### Build Artifacts (`npm.cmd run tauri build`)
| Artifact | Path | Size |
| --- | --- | --- |
| Release Executable | `src-tauri/target/release/metro-exodus-companion.exe` | `67,168,256` bytes (`64.06 MiB`) |
| Windows NSIS Installer | `src-tauri/target/release/bundle/nsis/Aurora Field Dossier_1.0.0_x64-setup.exe` | `58,737,030` bytes (`56.02 MiB`) |

## Verification
- `node scripts/validate-data.mjs`: 0 errors.
- `npx.cmd tsc --noEmit`: 0 errors.
- `npm.cmd run build`: succeeded cleanly (`✓ built in 3.01s`).
- Offline URL audit (`src/`, `index.html`, `dist/`): `0` external runtime URLs.
- `npm.cmd run tauri build`: succeeded cleanly (0 errors, NSIS installer generated at `56.02 MiB`).
