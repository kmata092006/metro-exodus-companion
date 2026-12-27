# Phase 7 v3 — Always-Accessible TitleBar & Window Controls Over Modals

> **Supersedes / Extends:** [phase-7-final-polish.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-7-final-polish.md) and [phase-7-v2-polish-fixes.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-7-v2-polish-fixes.md) (preserved untouched per the Standing Phase Versioning Rule).

## Summary of Changes

1. **Unblurred, Always-Interactive `TitleBar` Above Modal Backdrops (`src/styles/theme.css`, `src/components/TitleBar.tsx`, `src/components/ProfileSwitcher.tsx`, `src/components/SettingsModal.tsx`, `src/components/BackupModal.tsx`, `src/tabs/ObtainablesTab/ScopedResetModal.tsx`)**
   - Added `--titlebar-height: 3rem` (`48px`) in `src/styles/theme.css` and pinned `TitleBar` at `relative z-[60] h-[var(--titlebar-height)]`.
   - Updated every modal overlay backdrop (`OnboardingProfileModal`, `ProfileSwitcher`, `SettingsModal`, `BackupModal`, `ScopedResetModal`) from `fixed inset-0` to `fixed inset-x-0 bottom-0 top-[var(--titlebar-height)]` so dimming and backdrop-blur apply exclusively below the TitleBar.
   - Minimize, Maximize/Restore, Close, and `data-tauri-drag-region` remain crisp, unblurred, and interactive at all times—even during fresh onboarding or destructive reset confirmations.
   - `ToastHost.tsx` remains anchored at `bottom-5 right-5 z-[60]`, never overlapping top-right window controls.

2. **TitleBar Workspace Action Guards (`src/components/TitleBar.tsx`, `src/App.tsx`)**
   - Added `disableWorkspaceActions={needsOnboarding}` to `TitleBar.tsx` so Profile Switcher, Backup, and Settings buttons are cleanly disabled (`disabled:pointer-events-none disabled:opacity-45`) during fresh onboarding (`0` profiles) while window controls and dragging stay 100% enabled.
   - Updated `App.tsx` modal openers (`handleOpenProfiles`, `handleOpenBackup`, `handleOpenSettingsStandalone`) to cleanly close any previously open modal when switching from `TitleBar`, preventing overlapping modal stacks.

## Verification
- `Select-String` confirmed `0` remaining `fixed inset-0` modal backdrops in `src/`.
- `npx.cmd tsc --noEmit` passed with 0 errors.
- `npm.cmd run build` passed cleanly.
- `npm.cmd run tauri dev` compiled and launched cleanly.
