# Phase 8 v3 — Map Pin Spiderfy & Hover Labels, Profile Sort, Layout Fixes & App-Wide Flashlight

> **Status:** Implemented & verified (`validate-data`, `tsc --noEmit`, `npm run build`, `tauri dev`). **Final Windows NSIS installer rebuild (`npm run tauri build`) is intentionally paused awaiting user confirmation.**

## Summary of Refinements

### 1. Category Breakdown Hover Layout Shift Fix (`src/tabs/HomeTab/CategoryBreakdownCard.tsx`)
- Replaced the variable-height `min-h-[24px]` / `flex-wrap` hover callout strip below the chart with a strict fixed-height non-wrapping strip (`h-10`, `overflow-hidden`, `whitespace-nowrap`, `truncate`, `flex items-center justify-center`).
- Long category labels (e.g., *Night Hunter Stashes*) no longer wrap onto two lines or shift the rows below when hovering or unhovering chart segments or bars.

### 2. Readiness Insights Responsive Card Layout (`src/tabs/HomeTab/ReadinessInsightsCard.tsx`)
- Restored the 2-column desktop layout (`lg:grid-cols-12`):
  - **Left column (`lg:col-span-4`):** holds `Base Left`, `DLC Left`, and `Field Notes` stacked vertically as wide horizontal rectangular strips beside the Missable Items Tracker on `lg:` and above.
  - **Below `lg:`:** the 3 metric cards sit in a horizontal 3-column row (`sm:grid-cols-3`) above the Missable Items Tracker.
- Aligned inner metric content **vertically centered and left-aligned** (`flex items-center justify-start`, `text-left`) across all viewport widths.

### 3. Playthrough Profiles Sort Control & Settings Default
- **`src/types/save.ts`:** Added `ProfileSortOrder = 'created' | 'updated' | 'alphabetical' | 'progress'`, optional `updatedAt?: string` on `PlaythroughProfile`, and `profileSortOrder: ProfileSortOrder` on `AppSettings`.
- **`src/services/backupService.ts`:** Defaulted `profileSortOrder` to `'created'` and added backwards-compatible validation for `profile.updatedAt` (defaulting to `createdAt`) and `appSettings.profileSortOrder`.
- **`src/store/useProgressStore.ts`:** Stamped `updatedAt: now` on profile mutations (`toggleItem`, `setItemObtained`, `setItemNote`, `resetItemsByIds` + Undo, `createProfile`, `renameProfile`, `duplicateProfile`, `resetProfile` + Undo, `cycleProfileLock`) and normalized `updatedAt` in `persist.merge`.
- **`src/components/ProfileSwitcher.tsx`:** Added a compact header **Sort** dropdown (`ArrowUpDown` icon + active sort label + `ChevronDown`) supporting `Date Created`, `Date Updated`, `Alphabetical (A–Z)`, and `Completion Progress`, synced with `appSettings.profileSortOrder`.
- **`src/components/SettingsModal.tsx`:** Added **Default Profile Sort Order** under *Tracking & Defaults*.

### 4. Interactive Map — Overlapping Pin Spiderfy & Readable Hover Labels (`src/tabs/InteractiveMapTab/MapCanvas.tsx`, `src/styles/theme.css`)
- **Click-to-Spread (Spiderfy):** Clicking any obtainable pin that overlaps one or more other visible pins within `26px` at the current zoom smoothly spreads the cluster into a radial ring around the cluster centroid with subtle dashed Nixie-amber `<Polyline>` connector legs. Clicking any already-spread pin opens its normal `PinPopupContent` popup. Clicking empty map canvas, zooming, switching regions, or triggering a `flyTarget` collapses the spiderfy back to normal positions.
- **Dark Glassmorphic Hover Tooltips:** Added `<Tooltip direction="top">` on every obtainable pin (category label + pin title + `done/total` rollup for bundled pins) and every Reference POI pin (POI type label + POI title), styled via `.aurora-map-canvas .leaflet-tooltip.aurora-map-tooltip` with zero default white Leaflet styling.

### 5. App-Wide White Flashlight Effect & Settings Control
- **`src/types/save.ts`, `src/services/backupService.ts`:** Added `FlashlightMode = 'home' | 'all' | 'off'` (default `'home'`) on `AppSettings` with backwards-compatible validation.
- **`src/components/SettingsModal.tsx`:** Added **Cursor Flashlight Effect** (`Home Header Only` | `All Containers` | `Off`) under *Appearance & Motion*.
- **`src/tabs/HomeTab/index.tsx`:** Guarded the Home header spotlight and Nixie blue LED reactive boost when `flashlightMode === 'off'` (resetting CSS vars to `0`) and tagged the header with `data-home-header="true"` so `'all'` mode does not double-apply spotlight.
- **`src/App.tsx` & `src/styles/theme.css`:** Synced `document.documentElement.dataset.flashlight`. When `flashlightMode === 'all'` and reduced motion is off, a delegated `mousemove` listener updates `--panel-spot-x`, `--panel-spot-y`, and `--panel-spot-opacity` on the hovered outer `.dossier-panel` (excluding `data-home-header`). Using a `background-image` radial gradient on `.dossier-panel` keeps opaque darker nested wells (chart wells, chapter lists, map canvas) automatically excluded without clipping. Respects `reduceMotion === 'always'` and OS `prefers-reduced-motion`, and locks Nixie blue LED to a clean static glow when `flashlightMode === 'off'`.

## Build Status
- `node scripts/validate-data.mjs` — **PASSED** (14 chapters, 195 items, 145 map pins, 81 POIs, 68 achievements, 6 map PNGs, 20 icon PNGs).
- `npx.cmd tsc --noEmit` — **PASSED** (0 errors).
- `npm.cmd run build` — **PASSED** (`tsc && vite build` clean, 2358 modules, built in 22.59s).
- `npm.cmd run tauri dev` — launched for live user testing.
- `npm.cmd run tauri build` — **intentionally skipped** per user override until confirmation to finalize the NSIS installer.
