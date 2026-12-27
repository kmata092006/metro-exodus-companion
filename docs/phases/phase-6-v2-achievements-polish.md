# Phase 6 v2 — Achievements Breakdown & Default Spoiler Mask Polish

> **Supersedes / Extends:** [phase-6-achievements.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-6-achievements.md) (preserved untouched per the Standing Phase Versioning Rule).

## Summary of Changes

1. **Removed Duplicate Counter on 4 Breakdown Cards (`src/tabs/AchievementsTab/index.tsx`)**
   - Passed `showCounter={false}` to the 4 `NixieProgressBar` instances inside the breakdown row (`Base Campaign`, `New Game+`, `The Two Colonels`, `Sam's Story`) so each card displays only its top-right `X / Y` counter and the clean progress bar directly beneath it.
   - Left all other `NixieProgressBar` counters across the app (Overall `X / 68`, Home, Obtainables, Sidebar) unchanged.

2. **Masked Hidden Achievements by Default (`src/tabs/AchievementsTab/index.tsx`)**
   - Changed the initial state of `maskHiddenDetails` from `false` to `true` so locked hidden achievements are masked by default when opening the Achievements tab, while keeping the `Mask Hidden` toggle button active for instant reveal.

## Verification
- `npx.cmd tsc --noEmit` passed with 0 errors.
- `npm.cmd run build` passed cleanly.
- `npm.cmd run tauri dev` compiled and launched cleanly.
