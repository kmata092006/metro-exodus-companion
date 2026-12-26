# Phase 4 — Home Tab: Analytics Dashboard & Artyom's Nixie-Watch Digital Clock

> **Scope:** Executes Phase 4 from `docs/project-architecture-v2.md` (`[ARC-03]`–`[ARC-08]`) **plus** one leftover Phase 3 visual polish tweak (`ObtainableRow.tsx` collapsed read-only saved note styling). Prior phase docs (`phase-0` through `phase-3-v4`) remain untouched per the Standing Phase Versioning Rule.

## Summary of Changes

### 0. Leftover Phase 3 Tweak Completed in Phase 4 (`src/tabs/ObtainablesTab/ObtainableRow.tsx`)
- Removed the amber/yellow rounded badge box and `StickyNote` icon from the collapsed read-only saved note display.
- Replaced it with clean, understated plain italicized muted text directly beneath the item's location hint: `Note: <saved note text>` (`text-xs italic leading-relaxed text-[var(--text-muted)]`), wrapping cleanly across lines.
- Unused `StickyNote` import removed from `ObtainableRow.tsx`.

### 1. Artyom's Nixie-Watch Digital Clock (`src/components/NixieClock.tsx`, `src/styles/theme.css`)
- Built a custom Metro-inspired 24-hour Nixie-watch digital clock displaying `HH:MM:SS` inside dark recessed tube cells with warm amber filament glow (`#f7b963` + layered amber/rust text-shadow), subtle metallic bezel housing, `"ARTYOM // NIXIE"` micro-label, and a compact weekday/date readout underneath (e.g., `SAT · DEC 26, 2026`).
- Uses `tabular-nums`, semantic `<time dateTime={...}>`, proper `setInterval` cleanup on unmount, and subtle pulsing `:` separators (`@keyframes nixie-colon-pulse`).
- Respects `prefers-reduced-motion: reduce` by disabling colon animation and keeping separators static at `opacity: 0.9`.

### 2. Analytics Selectors & Chapter Jump State (`src/store/progressStats.ts`, `src/store/useProgressStore.ts`, `src/tabs/ObtainablesTab/OverallObtainablesView.tsx`)
- Added pure, memo-safe selectors to `src/store/progressStats.ts`:
  - `computeCategoryBreakdown(obtainedItems)`: returns all 8 `ItemCategory` buckets with exact `theme.css` pill colors, `completed`, `total`, `remaining`, and `percent`.
  - `computeChapterAnalytics(obtainedItems)`: returns canonical Base Game (10) and DLC (2) chapters that contain items, with completion ratios and map metadata.
  - `computeMissablesStats(obtainedItems)`: tracks all 13 flagged missable items (`tag === 'Missable'` or `missableNote`), secured/remaining counts, and remaining item preview entries.
- Added ephemeral (non-persisted) `pendingObtainablesChapter` state plus `openObtainablesForChapter(chapterId)` and `consumePendingObtainablesChapter()` actions to `useProgressStore.ts` so clicking any chapter bar or missable watchlist entry on Home jumps straight to `OverallObtainablesView` filtered to that chapter.
- Wired `useEffect` in `OverallObtainablesView.tsx` to apply and consume `pendingObtainablesChapter` cleanly.

### 3. Home Analytics Dashboard (`src/tabs/HomeTab/`, `src/App.tsx`)
- **[src/tabs/HomeTab/index.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/HomeTab/index.tsx):**
  - **Main Header Panel (`.dossier-panel`):** Active playthrough profile name, difficulty / `NG+` badges, live completion summary, quick action buttons (`Manage Profiles`, `Backup / Import`, `Settings`), `<NixieClock />` anchored top-right, and the retained 10-pill **Chart & Analytics Color Legend** along the bottom strip.
  - **Top KPI Row:** Four static `.dossier-panel` cards with live `NixieProgressBar` meters for Overall Obtainables (`X / 195`), Collectibles (`X / 132`), Gear & Mods (`X / 63`), and Global Achievements (`X / 68`, account-wide).
  - **Base Game vs. DLC Comparison Strip:** Side-by-side live `NixieProgressBar` breakdown for Base Game (`141` items, `49` achievements) vs. DLC Expansions (`54` items, `19` achievements).
- **[src/tabs/HomeTab/CategoryBreakdownCard.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/HomeTab/CategoryBreakdownCard.tsx):**
  - Custom lightweight offline SVG multi-segment donut completion ring colored with the exact `theme.css` pill color tokens, paired with 8 directly visible horizontal category progress bars showing exact `X / Y` and `%` values (no hover-only essential info).
- **[src/tabs/HomeTab/ChapterProgressChart.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/HomeTab/ChapterProgressChart.tsx):**
  - Chapter-by-chapter bar graph across Base Game (10 active chapters) and DLC Expansions (2 chapters) with `0% / 25% / 50% / 75% / 100%` plot axis ticks/gridlines, Nixie-amber → Tactical Olive completion bars, clickable bars jumping to Obtainables filtered to that chapter, and inline map-pin buttons on mapped chapters jumping directly to that region map.
- **[src/tabs/HomeTab/ReadinessInsightsCard.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/HomeTab/ReadinessInsightsCard.tsx):**
  - Static `.dossier-panel` showing remaining Base/DLC counts, active profile field notes count, and the Missable Items watchlist (up to 4 remaining missables clickable to jump to their chapter).
  - Interactive 5-card `.dossier-card-interactive` quick-jump grid to Overall Obtainables, Collectibles, Gear & Mods, Interactive Map, and Achievements.
- **[src/App.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/App.tsx):**
  - Replaced the Phase 2 placeholder Home view with `<HomeTab />` and cleaned up unused placeholder imports/constants.

## Files Created / Modified
- **Created:**
  - `src/components/NixieClock.tsx`
  - `src/tabs/HomeTab/index.tsx`
  - `src/tabs/HomeTab/CategoryBreakdownCard.tsx`
  - `src/tabs/HomeTab/ChapterProgressChart.tsx`
  - `src/tabs/HomeTab/ReadinessInsightsCard.tsx`
  - `docs/phases/phase-4-home-analytics.md`
- **Modified:**
  - `src/tabs/ObtainablesTab/ObtainableRow.tsx` *(leftover Phase 3 tweak)*
  - `src/tabs/ObtainablesTab/OverallObtainablesView.tsx`
  - `src/store/progressStats.ts`
  - `src/store/useProgressStore.ts`
  - `src/styles/theme.css`
  - `src/App.tsx`
  - `docs/HANDOFF.md`

## Verification
- `npx.cmd tsc --noEmit` passed with 0 errors.
- `npm.cmd run build` passed cleanly.
- `npm.cmd run tauri dev` compiled and launched `target\debug\metro-exodus-companion.exe` cleanly.
