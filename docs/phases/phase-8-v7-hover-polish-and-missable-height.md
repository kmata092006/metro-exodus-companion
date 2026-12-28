# Phase 8 v7 — Missable Items Tracker Height Fill, Snappy Hover Transitions & Pointer Cursors

> **Status:** Implemented & verified (`validate-data`, `tsc --noEmit`, `npm run build`, `tauri dev`). **Final Windows NSIS installer rebuild (`npm run tauri build`) is intentionally paused awaiting user confirmation.**

## Summary of Fixes

### 1. Missable Items Tracker Height Fill (`src/tabs/HomeTab/ReadinessInsightsCard.tsx`)
- Wrapped the Missable Items Tracker `<ul>` in a `lg:relative lg:min-h-0 lg:flex-1` container and positioned the `<ul>` with `lg:absolute lg:inset-0 lg:max-h-none lg:content-start` on `lg+` viewports.
- On regular and maximized windows, the scrollable list now fills 100% of the card height matched to the 3 left-hand metric cards with zero bottom dead space, while preserving the exact `max-h-[196px]` bounded scroll on narrower viewports (`< lg:`).

### 2. Removed Dark Hover Flash on Command Palette Items (`src/components/CommandPalette.tsx`)
- Removed `hover:bg-[var(--bg-sidebar)]` and `transition-colors` on result rows, applying `hover:border-[var(--pill-diary-border)] hover:bg-[var(--bg-card-hover)]` directly so hovering immediately displays the light highlight + Nixie-amber outline with zero dark intermediate flash.

### 3. Snappier Hover Transitions in Settings & Across the App (`src/components/SettingsModal.tsx`, `src/styles/theme.css`)
- Updated unselected option hovers in `SettingsModal.tsx` to a crisp light surface highlight + clean gray outline (`hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]/80`), visually distinct from the active Nixie-amber outline.
- Tightened `--duration-fast` (`115ms ease-out` for colors, borders, backgrounds, and text-shadow glows) and `150ms cubic-bezier(0.22, 1, 0.36, 1)` for subtle transforms across `.launcher-control`, `.dossier-card-interactive`, `.metric-tile`, `.sidebar-nav-item`, and `.interactive-label-hover`.

### 4. Global Pointing Hand Cursors (`src/styles/theme.css`, `src/components/BackupModal.tsx`)
- Added `cursor-pointer` to `"Change in Settings"` and action buttons in `BackupModal.tsx`.
- Added global base rules in `src/styles/theme.css` ensuring all enabled `button`, `[role="button"]`, `[role="checkbox"]`, `[role="radio"]`, and `a[href]` elements show `cursor: pointer`, while disabled controls show `cursor: not-allowed`.

## Build Status
- `node scripts/validate-data.mjs` — **PASSED** (14 chapters, 195 items, 145 map pins, 81 POIs, 68 achievements, 6 map PNGs, 20 icon PNGs).
- `npx.cmd tsc --noEmit` — **PASSED** (0 errors).
- `npm.cmd run build` — **PASSED** (`tsc && vite build` clean).
- `npm.cmd run tauri dev` — launched for live user preview.
- `npm.cmd run tauri build` — **intentionally skipped** awaiting user confirmation.
