# Phase 5 — Standalone Interactive Map

> **Scope:** Executes Phase 5 from `docs/project-architecture-v2.md` (`[ARC-02]`–`[ARC-08]`). Prior phase docs (`phase-0` through `phase-4-v3`) remain untouched per the Standing Phase Versioning Rule.

## Summary of Changes

### 1. Persisted Map Preferences (`src/types/save.ts`, `src/store/useProgressStore.ts`, `src/services/backupService.ts`, `src/store/progressStats.ts`)
- Added `ObtainedPinsMode = 'show' | 'dim' | 'hide'` and extended `UserProgressSave['mapPrefs']` with backwards-compatible optional `obtainedPinsMode` and `showPois` fields.
- Kept `hideCompletedPins` automatically synced with `obtainedPinsMode === 'hide'` in `updateMapPrefs` and hydration `merge`.
- Updated `backupService.ts` schema validation to accept and normalize optional `obtainedPinsMode` and `showPois` while remaining 100% compatible with older backup files.
- Added `computeMapRegionStats(map, obtainedItems)` in `progressStats.ts` to compute unique mapped obtainable progress per region.

### 2. Local Dark Metro Leaflet Styling (`src/styles/theme.css`)
- Bundled Leaflet CSS locally (`import 'leaflet/dist/leaflet.css'`) inside `MapCanvas.tsx` with zero external tile or CDN requests.
- Styled dark `#0E0F12` canvas background, dark glassmorphic popups (`rgba(20, 22, 27, 0.96)`, subtle `#3e4656` border, light close button), custom circular obtainable pin markers with category borders and Tactical Olive completion accents, muted rounded-square Reference POI markers, bundled pin ratio badges, and Nixie-amber radar pulse rings (static fallback under `prefers-reduced-motion`).

### 3. Modular Interactive Map (`src/tabs/InteractiveMapTab/`)
- **[mapIcons.ts](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/InteractiveMapTab/mapIcons.ts):** Resolves all obtainable & POI icons strictly to local `/assets/icons/*.png` assets and caches `L.DivIcon` instances so unchanged markers never flicker or close popups during toggles.
- **[MapRegionHeader.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/InteractiveMapTab/MapRegionHeader.tsx):** Base Game pills (`The Volga`, `Yamantau`, `The Caspian`, `The Taiga`, `The Dead City`) divided cleanly from DLC (`Sam's Story / Vladivostok`) with live mapped `X/Y` counts, linear chapters advisory strip with quick jump to Obtainables, and Yamantau exterior topo note.
- **[PinPopupContent.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/InteractiveMapTab/PinPopupContent.tsx):** Dark glassmorphic popup showing pin title, category pill(s), bundled `x / y obtained` rollup badge, interactive item checkboxes wired directly to `useProgressStore.toggleItem(itemId)`, slot/weapon/missable badges, location hint, and active profile saved `Note: <text>`.
- **[PoiPopupContent.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/InteractiveMapTab/PoiPopupContent.tsx):** Read-only info popup for reference POIs (zero completion checkboxes; never affects Obtainables or Home totals).
- **[MapControlsDrawer.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/InteractiveMapTab/MapControlsDrawer.tsx):** Collapsible right-side `.dossier-panel` with active region `NixieProgressBar`, `Show / Dim / Hide` obtained pins segmented control, obtainable category toggles with live `X/Y` counts, and clearly separated **Reference Layers (Not Counted in Completion)** with master `Show POIs` toggle and per-category POI toggles.
- **[MapCanvas.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/InteractiveMapTab/MapCanvas.tsx):** `L.CRS.Simple` React-Leaflet canvas supporting `2048×2048` base maps and `1024×1024` Vladivostok via `mapCoords.ts`, `ResizeObserver` viewport syncing, custom dark Metro Zoom In / Zoom Out / Reset View controls, floating `Layers` toggle when collapsed, and `flyTo` + popup auto-open controller.
- **[index.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/InteractiveMapTab/index.tsx):** Consumes `mapFocusTarget` from Obtainables/Home, automatically switches region, un-hides category or changes `Hide → Dim` when needed (with info toast), triggers radar pulse + smooth `flyTo`, opens the target pin popup, and clears `mapFocusTarget`.

### 4. Launcher Integration (`src/App.tsx`)
- Replaced the Phase 5 Map placeholder with full-height `<InteractiveMapTab />` (no outer `max-w-5xl` clamp or double scrollbars) and removed unused placeholder imports/memos.

## Files Created / Modified
- **Created:**
  - `src/tabs/InteractiveMapTab/mapIcons.ts`
  - `src/tabs/InteractiveMapTab/MapRegionHeader.tsx`
  - `src/tabs/InteractiveMapTab/PinPopupContent.tsx`
  - `src/tabs/InteractiveMapTab/PoiPopupContent.tsx`
  - `src/tabs/InteractiveMapTab/MapControlsDrawer.tsx`
  - `src/tabs/InteractiveMapTab/MapCanvas.tsx`
  - `src/tabs/InteractiveMapTab/index.tsx`
  - `docs/phases/phase-5-interactive-map.md`
- **Modified:**
  - `src/types/save.ts`
  - `src/store/useProgressStore.ts`
  - `src/store/progressStats.ts`
  - `src/services/backupService.ts`
  - `src/styles/theme.css`
  - `src/App.tsx`
  - `docs/HANDOFF.md`

## Verification
- `npx.cmd tsc --noEmit` passed with 0 errors.
- `npm.cmd run build` passed cleanly with zero external URLs.
- `npm.cmd run tauri dev` compiled and launched cleanly.
