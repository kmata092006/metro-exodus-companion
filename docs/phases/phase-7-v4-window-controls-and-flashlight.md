# Phase 7 v4 — Floating Window Controls Over Full-Screen Blur & White Flashlight Spotlight

> **Supersedes / Extends:** [phase-7-final-polish.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-7-final-polish.md), [phase-7-v2-polish-fixes.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-7-v2-polish-fixes.md), and [phase-7-v3-titlebar-window-controls.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-7-v3-titlebar-window-controls.md) (all preserved untouched per the Standing Phase Versioning Rule).

## Summary of Changes

1. **Full-Screen Modal Blur with Floating Window Controls (`src/components/TitleBar.tsx`, `ProfileSwitcher.tsx`, `SettingsModal.tsx`, `BackupModal.tsx`, `ScopedResetModal.tsx`)**
   - Lowered `TitleBar` back to normal shell stacking level so the logo, profile pill, Backup, and Settings buttons blur cleanly behind modal backdrops.
   - Restored all modal backdrops (`OnboardingProfileModal`, `ProfileSwitcher`, `SettingsModal`, `BackupModal`, `ScopedResetModal`) to full-window `fixed inset-0` so backdrop blur covers the entire app edge-to-edge.
   - Extracted the 3 window control buttons (`Minimize`, `Maximize/Restore`, `Close`) into a dedicated floating top-right container (`fixed top-0 right-0 z-[70] h-[var(--titlebar-height)]`) with transparent background and crisp hover states, reserving `pr-[8.5rem]` inside `TitleBar` so utility buttons never collide with them.
   - `ToastHost.tsx` remains anchored at `bottom-5 right-5 z-[60]`, clear of the top-right window controls.

2. **White Flashlight Cursor Spotlight (`src/styles/theme.css`)**
   - Updated `.home-header-spotlight` from warm Nixie-amber to a clean, soft white flashlight glow (`rgba(255, 255, 255, 0.16) 0%, rgba(235, 245, 255, 0.06) 42%, transparent 72%`).
   - Preserved Artyom's Nixie clock proximity-reactive blue LED bulb and reduced-motion behavior.

## Verification
- `npx.cmd tsc --noEmit` passed with 0 errors.
- `npm.cmd run build` passed cleanly.
- `npm.cmd run tauri dev` compiled and launched cleanly.
