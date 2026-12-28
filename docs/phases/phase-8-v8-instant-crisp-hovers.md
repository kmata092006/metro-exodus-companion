# Phase 8 v8 — Instant, Zero-Trail Crisp Hovers (Command Palette, Settings & Profiles)

> **Status:** Implemented & verified (`validate-data`, `tsc --noEmit`, `npm run build`, `tauri dev`). **Final Windows NSIS installer rebuild (`npm run tauri build`) is intentionally paused awaiting user confirmation.**

## Root-Cause Diagnosis & Fixes

### 1. Command Palette Single-Source Instant Selection (`src/components/CommandPalette.tsx`)
- **Root Cause:** Unselected result rows had CSS `:hover` background/border styles competing with React's `selectedIndex` (`onMouseEnter` state update), causing a brief 1-frame double-flash.
- **Fix:** Applied `transition-none` on every result row and removed competing `:hover` background/border classes so `selectedIndex` (updated on `onMouseEnter` and arrow keys) is the single source of truth for the active highlight.

### 2. Zero-Trail Hover-Out in Settings & Global Controls (`src/components/SettingsModal.tsx`, `src/styles/theme.css`)
- **Root Cause:** Base `.launcher-control` and `.dossier-card-interactive` rules previously declared `transition` on background, border, color, and box-shadow, causing hover-out animations to linger and trail behind the cursor.
- **Fix:**
  - Added `.crisp-control` and `.crisp-card` utilities with `transition: none` on the base state so background highlights and outlines snap on and off at `0ms` on hover-out.
  - Applied subtle `transform` micro-motion (`75ms–80ms cubic-bezier(0.2, 0, 0, 1)`) strictly on `:hover` under `Full Effects` (never animating `box-shadow` or `all`).
  - Updated `.launcher-control` and `.dossier-card-interactive` globally so background/border/color transitions are `0ms` instant on hover-out, eliminating trailing glow across lists.
  - Switched Settings sidebar tabs, radio option cards, and footer/close buttons to `.crisp-control`.

### 3. Playthrough Profiles Cards & Action Buttons (`src/components/ProfileSwitcher.tsx`)
- Removed `transition-all` and `.dossier-card-interactive` from profile cards, replacing them with `.crisp-card` (`0ms` bg/border snap on hover-out, `75ms` GPU transform on `:hover` under `Full Effects`).
- Switched profile action buttons (`Rename`, `Duplicate`, `Reset`, `Delete`), Lock toggle, and Sort dropdown controls to `.crisp-control`.

## Build Status
- `node scripts/validate-data.mjs` — **PASSED** (14 chapters, 195 items, 145 map pins, 81 POIs, 68 achievements, 6 map PNGs, 20 icon PNGs).
- `npx.cmd tsc --noEmit` — **PASSED** (0 errors).
- `npm.cmd run build` — **PASSED** (`tsc && vite build` clean).
- `npm.cmd run tauri dev` — launched for live user preview.
- `npm.cmd run tauri build` — **intentionally skipped** awaiting user confirmation.
