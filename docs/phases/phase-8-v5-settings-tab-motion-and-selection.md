# Phase 8 v5 — Settings Tab Persistence, Richer Motion Effects & Native Desktop Text-Selection Lock

> **Status:** Implemented & verified (`validate-data`, `tsc --noEmit`, `npm run build`, `tauri dev`). **Final Windows NSIS installer rebuild (`npm run tauri build`) is intentionally paused awaiting user confirmation.**

## Summary of Fixes & Enhancements

### 1. Fixed Settings Modal Jumping Back to "General & Startup" (`src/components/SettingsModal.tsx`)
- **Root Cause:** `SettingsModal`'s `useEffect` previously depended on `[open, returnToBackup, onClose]`. Because `App.tsx` passed an inline `handleCloseSettings` callback, toggling any setting inside `SettingsModal` updated Zustand state, re-rendered `App.tsx`, created a new `onClose` function reference, and re-triggered `setActiveSection('general')`.
- **Fix:** Separated open-transition tracking (`wasOpenRef` watching `open: false → true`) from the `Escape` key listener (using an `onCloseRef`). `activeSection` now only initializes when opening the modal and stays on the user's selected tab across any settings updates.

### 2. Richer, Tasteful Motion Effects Under `Full Effects` (`src/styles/theme.css`, `src/components/SidebarNav.tsx`, `src/components/CommandPalette.tsx`)
- **Interactive Cards & Rows:** `.dossier-card-interactive` now lifts smoothly with a gentle scale (`translateY(-2px) scale(1.01)` with `200ms cubic-bezier(0.22, 1, 0.36, 1)`) and crisp tactile press (`scale(0.99)`).
- **Interactive Pills, Mode Toggles & Header Buttons:** Added springy hover pop (`translateY(-1px) scale(1.04)`) and tactile click-down (`scale(0.96)`) on pills, `[role="radio"]` controls, and header action buttons under `Full Effects`.
- **Sidebar Navigation:** Added subtle `translateX(3px)` hover nudge on inactive nav links & quick-jump map buttons (`.sidebar-nav-item`) and gentle pulse on the active Nixie accent bar (`.sidebar-active-indicator`).
- **Charts, Progress & Popups:** Enhanced `.chart-spring-item:hover` (`scale(1.035)`), added a subtle animated sheen (`progress-shimmer`) along `.nixie-progress-fill`, updated `.launcher-modal-panel` (`scale(0.96) translateY(10px) → 1`), `.launcher-palette-panel` (`scale(0.96) translateY(-6px) → 1`), and `.launcher-toast` (`translateX(16px) → 0`).
- **Strict 3-Tier Compliance:** `Minimal Effects` disables all kinetic lifts, scales, nudges, bounces, shimmer, and entrance slides while keeping Cursor Flashlight and text/accent hover glows; `No Effects (Instant)` enforces `0ms` transitions/animations with flat hover highlights only.

### 3. Native Desktop Text-Selection Lock (`src/styles/theme.css`, `src/components/SettingsModal.tsx`)
- Set `user-select: none; -webkit-user-select: none;` globally on `html, body, #root` so dragging across headers, cards, pills, sidebar items, and modals never highlights stray UI text.
- Re-enabled `user-select: text; -webkit-user-select: text;` on `input`, `textarea`, `[contenteditable="true"]`, and `.select-text` (including the Backup Export Destination path readout in `SettingsModal.tsx`).

## Build Status
- `node scripts/validate-data.mjs` — **PASSED** (14 chapters, 195 items, 145 map pins, 81 POIs, 68 achievements, 6 map PNGs, 20 icon PNGs).
- `npx.cmd tsc --noEmit` — **PASSED** (0 errors).
- `npm.cmd run build` — **PASSED** (`tsc && vite build` clean).
- `npm.cmd run tauri dev` — launched for live user preview.
- `npm.cmd run tauri build` — **intentionally skipped** awaiting user confirmation.
