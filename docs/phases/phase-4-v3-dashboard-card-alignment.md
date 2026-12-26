# Phase 4 v3 — Home Dashboard Card Alignment & Counter Polish

> **Supersedes / Extends:** [phase-4-home-analytics.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-4-home-analytics.md) and [phase-4-v2-nixie-clock-redesign.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-4-v2-nixie-clock-redesign.md) (preserved untouched per the Standing Phase Versioning Rule).

## Summary of Changes

1. **Equal-Height Chart Cards (`src/tabs/HomeTab/index.tsx`, `CategoryBreakdownCard.tsx`, `ChapterProgressChart.tsx`)**
   - Added `items-stretch` to the 2-column charts grid (`xl:grid-cols-12`) and `h-full` to both `CategoryBreakdownCard` and `ChapterProgressChart` `<section>` panels so their bottom edges align pixel-for-pixel when displayed side-by-side.
   - Updated the 8-row category progress list inside `CategoryBreakdownCard.tsx` to `flex flex-1 flex-col justify-between gap-2.5` so extra vertical space distributes evenly down to the bottom edge instead of leaving a blank gap.

2. **Single-Line Header Counter (`src/tabs/HomeTab/CategoryBreakdownCard.tsx`)**
   - Added `whitespace-nowrap shrink-0` to the top-right `X / 195` counter so it never wraps across two lines.

## Verification
- `npx.cmd tsc --noEmit` passed with 0 errors.
- `npm.cmd run build` passed cleanly.
- `npm.cmd run tauri dev` served the updated layout cleanly via Vite HMR.
