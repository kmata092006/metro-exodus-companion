# Phase 8 v9 — Clean Highlight Hovers (Keep Sidebar & Non-Clickable Metric Card Effects)

> **Status:** Implemented & verified (`validate-data`, `tsc --noEmit`, `npm run build`, `tauri dev`). **Final Windows NSIS installer rebuild (`npm run tauri build`) is intentionally paused awaiting user confirmation.**

## Summary of Changes

### 1. Clean Highlight-Only Hovers on Clickable Controls (`src/styles/theme.css`)
- Removed all hover scaling, growing, lifting, and click-down shrinking (`transform: translateY(...) scale(...)` on `:hover` and `:active`) across clickable interactive elements: `.dossier-card-interactive`, `.crisp-card`, `.launcher-card`, `.launcher-control`, `.crisp-control`, `.action-pop`, `.action-icon-lift`, `.action-icon-nudge`, filter pills, and `[role="radio"]` toggles.
- Restored crisp highlight-only hover states (elevated surface background tint + crisp border highlight) with zero movement or jitter.

### 2. Preserved Sidebar, Metric Card, Chart & Flashlight Effects
- **App Sidebar (`SidebarNav.tsx`):** Preserved `.sidebar-nav-item` horizontal nudge (`translateX(3px)`), unified Obtainables hover + glowing dropdown chevron, and `.sidebar-active-indicator`.
- **Non-Clickable Metric Cards (`.metric-tile`):** Preserved soft hover scale (`translateY(-1px) scale(1.02)`) + color-matched border/glow on Readiness Insights (`Base Left`, `DLC Left`, `Field Notes`), Home KPI cards, and Achievements 4-card breakdown tiles.
- **Charts, Flashlight & Entrance Animations:** Preserved Home Category Breakdown chart hover effects, Cursor Flashlight Effect, Nixie blue stealth LED, and modal/tab/progress transitions under the 3-tier Visual Effects & Motion setting.

## Build Status
- `node scripts/validate-data.mjs` — **PASSED** (14 chapters, 195 items, 145 map pins, 81 POIs, 68 achievements, 6 map PNGs, 20 icon PNGs).
- `npx.cmd tsc --noEmit` — **PASSED** (0 errors).
- `npm.cmd run build` — **PASSED** (`tsc && vite build` clean).
- `npm.cmd run tauri dev` — launched for live user preview.
- `npm.cmd run tauri build` — **intentionally skipped** awaiting user confirmation.
