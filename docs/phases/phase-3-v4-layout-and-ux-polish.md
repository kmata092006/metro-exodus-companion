# Phase 3 v4 — Row Layout, Profile Auto-Close & Header Action Polish

> **Supersedes / Extends:** [phase-3-obtainables.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-3-obtainables.md), [phase-3-v2-obtainables-notes-fix.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-3-v2-obtainables-notes-fix.md), and [phase-3-v3-notes-and-profile-ux.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-3-v3-notes-and-profile-ux.md) (all preserved untouched per the Standing Phase Versioning Rule).

## Summary of Changes

1. **Fixed Vertical Gap in `ObtainableRow.tsx` (`src/tabs/ObtainablesTab/ObtainableRow.tsx`)**
   - Refactored the row layout beside the checkbox into a clean two-column structure:
     - **Left content column (`min-w-0 flex-1`):** Item `#index`, title, and category/slot/weapon/tag pills on the top line, immediately followed by the location description (`mt-1`), and the read-only note badge or active note input (`mt-2`).
     - **Right actions column (`shrink-0 flex flex-col items-end gap-1.5`):** `Locate on Map` + `+ Note` / `Edit Note` in the top row, with the red `X Delete Note` button stacked directly underneath when `hasNote` is true.
   - Because the right column sits beside the entire left column rather than inside the title row, showing `Delete Note` no longer stretches the title row or pushes the item description downward.

2. **Auto-Close `ProfileSwitcher.tsx` Modal on Profile Selection (`src/components/ProfileSwitcher.tsx`)**
   - Clicking or pressing `Enter` / `Space` on an inactive profile card now calls `onClose()` immediately after `switchProfile(profile.id)` so the modal dismisses automatically and returns straight to the tracker.
   - Clicking management controls inside a card (`Rename`, `Duplicate`, `Reset`, `Delete`, confirmations, or `New Playthrough`) keeps the modal open.

3. **Right-Aligned Header Action Buttons & Overall Obtainables Actions**
   - Updated [CollectiblesSubtabView.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/ObtainablesTab/CollectiblesSubtabView.tsx) and [GearModsSubtabView.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/ObtainablesTab/GearModsSubtabView.tsx) header button groups to `flex shrink-0 flex-wrap items-center justify-end gap-2` so `Copy Summary` and the scoped reset button sit flush to the right edge on desktop and remain right-aligned if wrapped on narrow widths.
   - Extended `buildScopedSummary` in [copySummary.ts](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/ObtainablesTab/copySummary.ts) to support `'all'` (all 195 obtainables grouped by chapter with `[x]`/`[ ]` states and personal notes).
   - Added right-aligned `Copy Summary` and `Reset Obtainables` buttons (wired to `ScopedResetModal` and `resetItemsByIds` with 1-click Undo toast) to [OverallObtainablesView.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/ObtainablesTab/OverallObtainablesView.tsx).

## Verification
- `npx.cmd tsc --noEmit` passed with 0 errors.
- `npm.cmd run build` passed cleanly.
- `npm.cmd run tauri dev` compiled and launched cleanly.
