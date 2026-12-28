# Phase 8 v10 — Smart-Flipping Difficulty Dropdown & Deep `Full Effects` Hover Performance Fix

> **Status:** Implemented & verified (`validate-data`, `tsc --noEmit`, `npm run build`, `tauri dev`). **Final Windows NSIS installer rebuild (`npm run tauri build`) is intentionally paused awaiting user confirmation.**

## 1. Smart Upward/Downward Flip for Difficulty Dropdown (`src/components/DifficultySelect.tsx`)
- Added `triggerRef` and `openUpward` state computed on open by comparing the trigger button's vertical midpoint against the closest modal container (`[data-flashlight-modal="true"], .launcher-modal-panel, [role="dialog"]`, falling back to `window.innerHeight / 2`).
- Opens **upward** (`bottom-full mb-1.5`) when the trigger sits below the modal's vertical center, and **downward** (`top-full mt-1.5`) otherwise, while preserving the exact same top-to-bottom option order (`Reader` → `Easy` → `Normal` → `Hardcore` → `Ranger Hardcore`, plus optional `Unspecified`).
- Removed `transition-colors` on dropdown option buttons so option hover highlights snap instantly (`0ms`).

## 2. Exact Root Causes & Fixes for `Full Effects` Hover Lag (vs. `Minimal Effects`)
1. **Infinite 60fps CSS Animations Underneath Full-Screen `backdrop-filter: blur(8px)` Modals:**
   - *Cause:* Under `Full Effects`, 10–15 infinite `.nixie-progress-fill::after` shimmer loops (`progress-shimmer 2.8s infinite`), `.sidebar-active-indicator` (`indicator-pulse 2.4s infinite`), and background `.nixie-tube-colon` / `.aurora-pin-radar` animations continuously invalidated pixels underneath `.launcher-modal-backdrop { backdrop-filter: blur(8px); }`, forcing WebView2 to re-blur the full backdrop every frame while any modal was open. `Minimal Effects` suppressed those loops, immediately making hovers feel snappy.
   - *Fix:*
     - Converted `.nixie-progress-fill::after` in [NixieProgressBar.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/components/NixieProgressBar.tsx) and [theme.css](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/styles/theme.css) from an infinite loop into a **one-shot `620ms` sheen** triggered only when `completed` changes (0% idle cost).
     - Removed the infinite `indicator-pulse` animation on `.sidebar-active-indicator`.
     - Synced `document.body.dataset.modalOpen` in [TitleBar.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/components/TitleBar.tsx)'s existing `MutationObserver` and paused `.nixie-tube-colon` and `.aurora-pin-radar` whenever a modal is open.
2. **Flashlight `pointermove` Loop Layout Thrashing & Blurred Background Mutations (`src/App.tsx`):**
   - *Cause:* `updateTargets()` interleaved `getBoundingClientRect()` reads with `style.setProperty(...)` writes, updated `.dossier-panel` elements hidden underneath open blurred modals, and repeatedly wrote `--panel-spot-opacity: 0` on out-of-range elements.
   - *Fix:* Separated Pass 1 (batched DOM reads, skipping off-screen elements) from Pass 2 (batched DOM writes), tracked active nodes via `litElements` `Set` so only state transitions write styles, and stopped mutating background panels or `#nixie-clock-wrap` whenever a modal is open.
3. **Remaining `transition-colors` / `transition-all` Classes:**
   - Removed hover-out transition trails on clickable rows, options, and buttons across `DifficultySelect.tsx`, `ObtainableRow.tsx`, `AchievementRow.tsx`, `ReadinessInsightsCard.tsx`, `ChapterProgressChart.tsx`, `MapControlsDrawer.tsx`, `PinPopupContent.tsx`, `ProfileSwitcher.tsx`, and `SidebarNav.tsx`.
   - Preserved all desired `Full Effects` polish: Sidebar hover nudge + glowing chevron, non-clickable `.metric-tile` soft scale + glow, Category Breakdown chart hovers, Cursor Flashlight, Nixie blue LED, and crisp modal/tab/progress entrances.

## Build Status
- `node scripts/validate-data.mjs` — **PASSED** (14 chapters, 195 items, 145 map pins, 81 POIs, 68 achievements, 6 map PNGs, 20 icon PNGs).
- `npx.cmd tsc --noEmit` — **PASSED** (0 errors).
- `npm.cmd run build` — **PASSED** (`tsc && vite build` clean).
- `npm.cmd run tauri dev` — launched for live user preview.
- `npm.cmd run tauri build` — **intentionally skipped** awaiting user confirmation.
