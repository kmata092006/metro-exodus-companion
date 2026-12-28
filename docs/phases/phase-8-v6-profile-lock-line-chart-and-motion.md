# Phase 8 v6 — Profile-Only Lock Scope, Line/Area Chart Replacement & Disciplined Motion Polish

> **Status:** Implemented & verified (`validate-data`, `tsc --noEmit`, `npm run build`, `tauri dev`). **Final Windows NSIS installer rebuild (`npm run tauri build`) is intentionally paused awaiting user confirmation.**

## Summary of Refinements

### 1. Scoped Profile Locks Strictly to Profile Management Actions (`src/store/useProgressStore.ts`, `src/components/ProfileSwitcher.tsx`, `src/components/TitleBar.tsx`, `src/tabs/HomeTab/index.tsx`)
- Removed the `locked` read-only blocks from `toggleItem`, `setItemObtained`, and `setItemNote` so checking off obtainables, toggling map pins, and editing/deleting personal notes always work smoothly regardless of profile lock state.
- Preserved the 3-state lock strictly for profile management actions:
  - `unlocked`: Rename/Edit, Duplicate, Reset, Delete, and bulk-delete allowed.
  - `protected`: Blocks Reset, Delete, and bulk-delete; Rename/Edit and Duplicate allowed.
  - `locked`: Blocks Rename/Edit, Duplicate, Reset, Delete, and bulk-delete.
- Updated badge labels and tooltips from `"Read-Only"` to **`Profile Locked`** (`"Profile Locked — Rename, Duplicate, Reset & Delete disabled"`).

### 2. Replaced Radial Rings with a 100% Offline SVG Line / Area Chart (`src/tabs/HomeTab/CategoryBreakdownCard.tsx`)
- Replaced the Radial Rings mode with a clean **Line / Area Chart** (`TrendingUp` icon, mode `'line'`), giving Category Breakdown **Pie / Donut**, **Bar Chart**, and **Line / Area**.
- Plots all 8 categories across `0%–100%` with a translucent Nixie-amber gradient fill, crisp polyline, dashed vertical hover guide, and color-coded interactive data nodes wired to the fixed-height hover callout strip.
- Under `Full Effects`, hovering a node scales it outward with a matching glow; under `Minimal Effects`, scaling is disabled and only a crisp outline and glow appear.

### 3. Disciplined Motion Polish (`Full Effects`) & Tightened `Minimal Effects` (`src/styles/theme.css`, `src/tabs/HomeTab/`, `src/tabs/AchievementsTab/`, `src/tabs/ObtainablesTab/ObtainableRow.tsx`)
- **Full Effects:**
  - Added `.metric-tile` (`--amber`, `--cyan`, `--olive`, `--purple`) hover scale (`translateY(-1px) scale(1.02)`) with color-matched border tint and soft outer glow on Readiness Insights metric tiles, Home KPI cards, and Achievements 4-card breakdown tiles.
  - Added `.action-pop` (`scale(1.04)` hover / `scale(0.96)` active) and icon micro-motion (`.action-icon-lift` on `Locate on Map`, `.action-icon-nudge` on Home Quick-Jump arrows).
- **Minimal Effects:** Stripped all kinetic scaling, lifting, nudging, bouncing, and slide animations across cards, tiles, buttons, icons, sidebar items, and Category Breakdown charts (Pie/Donut, Bar, Line/Area)—keeping only flat/background highlights, text underlines & subtle glows, box outline hovers, and Cursor Flashlight.
- **No Effects (Instant):** Remains `0ms` instant with flat hover highlights only and Flashlight locked off.

## Build Status
- `node scripts/validate-data.mjs` — **PASSED** (14 chapters, 195 items, 145 map pins, 81 POIs, 68 achievements, 6 map PNGs, 20 icon PNGs).
- `npx.cmd tsc --noEmit` — **PASSED** (0 errors).
- `npm.cmd run build` — **PASSED** (`tsc && vite build` clean).
- `npm.cmd run tauri dev` — launched for live user preview.
- `npm.cmd run tauri build` — **intentionally skipped** awaiting user confirmation.
