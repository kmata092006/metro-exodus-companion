# Phase 8 v4 — Continuous Flashlight, Modal Drag Strip, 3-Tier Motion & Effects System, and Popup Lighting

> **Status:** Implemented & verified (`validate-data`, `tsc --noEmit`, `npm run build`, `tauri dev`). **Final Windows NSIS installer rebuild (`npm run tauri build`) is intentionally paused awaiting user confirmation.**

## Summary of Refinements

### 1. Continuous App-Wide Flashlight Across Neighboring Container Edges (`src/App.tsx`, `src/tabs/HomeTab/index.tsx`, `src/styles/theme.css`)
- Upgraded pointer tracking in `src/App.tsx` to a single `requestAnimationFrame`-throttled `window` `pointermove` loop evaluating all visible target `.dossier-panel` and `[data-flashlight-modal="true"]` containers within a `320px` radius of the cursor.
- Moving the cursor near the edge of a panel or across the gap between adjacent panels smoothly spills the white flashlight onto neighboring outer containers while keeping darker nested inner wells excluded.
- Removed the redundant header-local mouse handler in `src/tabs/HomeTab/index.tsx` and synced Nixie clock reactive `--led-boost` from the same `rAF` loop.

### 2. Invisible Window Drag Strip Over Open Modals (`src/components/TitleBar.tsx`)
- Added a `MutationObserver` watching `[role="dialog"]` presence and rendering an invisible `fixed top-0 left-0 right-[8.5rem] z-[65] h-[var(--titlebar-height)]` drag strip with `data-tauri-drag-region` and double-click maximize support whenever any modal or onboarding popup is open.
- Lets users move the frameless window freely while any modal is open without blocking the floating window controls at `z-[70]` or normal TitleBar buttons when no modal is open.

### 3. 3-Tier Visual Effects & Motion Setting (`src/types/save.ts`, `src/hooks/useReducedMotion.ts`, `src/store/useProgressStore.ts`, `src/services/backupService.ts`, `src/components/SettingsModal.tsx`, `src/styles/theme.css`)
- Upgraded `reduceMotion` into a 3-tier `Visual Effects & Motion` setting (`'full' | 'minimal' | 'none'`), migrating legacy `'system'` → `'full'` and `'always'` → `'none'` cleanly in both Zustand hydration and backup validation:
  1. **`Full Effects` (`full`, default):** All motion effects, text/accent glows, Nixie animations, and Cursor Flashlight are active.
  2. **`Minimal Effects` (`minimal`):** Disables kinetic/spring motion animations while keeping the **Cursor Flashlight Effect** and subtle text/accent hover glows.
  3. **`No Effects (Instant)` (`none`):** Forces `0ms` transitions/animations, disables text/input/LED glows (retaining clean flat hover highlights), locks Nixie blue LED to a flat static state, and disables & locks Cursor Flashlight controls with an inline explanation.

### 4. Tasteful Motion Effects (`src/styles/theme.css`, `src/App.tsx`, `src/components/NixieProgressBar.tsx`, `src/tabs/ObtainablesTab/ObtainableRow.tsx`, `src/tabs/AchievementsTab/AchievementRow.tsx`)
- **Modal Entrance:** Crisp fade + subtle scale/lift (`180ms cubic-bezier(0.16, 1, 0.3, 1)`).
- **Tab Switch Transition:** Subtle fade-in (`tab-panel-enter`, `150ms`) on tab/subtab switches.
- **Progress Bar Fluidity:** Smooth `320ms ease-out` width transitions on `NixieProgressBar`.
- **Tactile Check Pop:** Micro-pop (`scale(0.88) → scale(1.06) → scale(1)`) on `ObtainableRow` and `AchievementRow` indicators when checking/unlocking an item.
- **Interactive Card Lift:** Gentle `-1px` micro-lift on `.dossier-card-interactive` hover.

### 5. Flashlight Effect on Popups & Modals (`src/components/SettingsModal.tsx`, `src/types/save.ts`, `src/services/backupService.ts`, Modal Components)
- Added `flashlightIncludeModals: boolean` (default `true`) with backup validation and a **"Also illuminate popups & modals"** checkbox under *Settings → Appearance & Motion* (disabled when Flashlight is `Off` or Motion & Effects is `No Effects (Instant)`).
- Tagged modal dialog panels (`ProfileSwitcher`, `OnboardingProfileModal`, `SettingsModal`, `BackupModal`, `ScopedResetModal`, `CommandPalette`, and the bulk delete confirmation dialog) with `data-flashlight-modal="true"`.

## Build Status
- `node scripts/validate-data.mjs` — **PASSED** (14 chapters, 195 items, 145 map pins, 81 POIs, 68 achievements, 6 map PNGs, 20 icon PNGs).
- `npx.cmd tsc --noEmit` — **PASSED** (0 errors).
- `npm.cmd run build` — **PASSED** (`tsc && vite build` clean).
- `npm.cmd run tauri dev` — launched for live user inspection.
- `npm.cmd run tauri build` — **intentionally skipped** awaiting user confirmation.
