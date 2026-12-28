# Phase 8 v2 — Home Polish, Scoped Search Bars, Unified Sidebar Hover & Bulk Profile Delete

> **Supersedes / Extends:** [phase-8-search-audit-packaging.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-8-search-audit-packaging.md) (preserved untouched per the Standing Phase Versioning Rule).

## Summary of Changes

1. **Category Breakdown List Hover Refinement (`src/tabs/HomeTab/CategoryBreakdownCard.tsx`)**
   - Removed background highlight boxes and dot scaling/movement on hovered list rows below the chart (only chart/graph segments pop outward on hover).
   - Replaced with a clean, color-matched text & dot glow (`textShadow` + `boxShadow`) on hovered rows.

2. **Readiness Insights Horizontal Metric Row & Left-Aligned Narrow Layout (`src/tabs/HomeTab/ReadinessInsightsCard.tsx`)**
   - Arranged `Base Left`, `DLC Left`, and `Field Notes` in a horizontal 3-card row (`grid gap-3 sm:grid-cols-3`) above the Missable Items Tracker.
   - Left-aligned the inner content blocks inside those three cards on narrower viewports (`justify-start lg:justify-center`), keeping inner text left-aligned across all widths.

3. **Strictly Scoped In-Page Search Placeholders (`src/tabs/ObtainablesTab/`)**
   - Updated each search input placeholder to clearly reflect its strictly scoped catalog:
     - `OverallObtainablesView.tsx`: `"Search all 195 obtainables, chapters, or notes…"`
     - `CollectiblesSubtabView.tsx`: `"Search 132 collectibles (diaries, postcards, music, stashes)…"`
     - `GearModsSubtabView.tsx`: `"Search 63 gear & weapon mods…"`
   - Global `Ctrl+K` Command Palette in `TitleBar.tsx` remains unchanged.

4. **Unified Sidebar `Obtainables` Row Hover + Growing/Glowing Arrow (`src/components/SidebarNav.tsx`)**
   - Merged the `Obtainables` label button and its chevron button into one unified row container with a single continuous hover highlight across the entire row.
   - Added a growing/glowing chevron hover effect (`group-hover/chev:scale-125 group-hover/chev:text-[var(--accent-nixie)] group-hover/chev:drop-shadow-[0_0_6px_rgba(229,154,60,0.75)]`), respecting reduced motion (`motion-reduce:group-hover/chev:scale-100`).

5. **Playthrough Profiles Multi-Select Bulk Delete (`src/components/ProfileSwitcher.tsx`, `src/store/useProgressStore.ts`)**
   - Added a multi-select checkbox to each profile card (`e.stopPropagation()`), automatically disabled on `protected` and `locked` profiles with an explanatory tooltip.
   - Revealed a red `Delete Selected (N)` button beside `Done` in the footer when 1+ profiles are selected.
   - Added a full-window (`fixed inset-0 z-[60]`) confirmation modal listing all selected profile names, difficulties, NG+ tags, and item progress before calling `deleteProfiles(ids)` (which also guards against `protected`/`locked` IDs, switches cleanly if the active profile was deleted, and triggers `OnboardingProfileModal` if all profiles are removed).

## Verification
- `npx.cmd tsc --noEmit`: passed with 0 errors.
- `npm.cmd run build`: passed cleanly.
- `npm.cmd run tauri dev`: compiled and launched cleanly.
- *(Note: NSIS installer rebuild is deferred until Phase 8 v3 per roadmap.)*
