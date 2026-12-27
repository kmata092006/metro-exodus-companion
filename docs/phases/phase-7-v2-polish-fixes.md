# Phase 7 v2 — Spotlight & Nixie LED Fix, Profile Form Alignment & Full Lock Duplicate Guard

> **Supersedes / Extends:** [phase-7-final-polish.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-7-final-polish.md) (preserved untouched per the Standing Phase Versioning Rule).

## Summary of Changes

1. **Home Header Cursor Spotlight & Reactive Nixie Blue Stealth LED (`src/tabs/HomeTab/index.tsx`, `src/components/NixieClock.tsx`, `src/styles/theme.css`)**
   - Placed `.home-header-spotlight` at `z-index: 1` above the `.dossier-panel` matte surface (with header content at `z-[2]`), bumped its warm Nixie-amber radial gradient visibility (`300px circle`, `rgba(243, 189, 117, 0.18)`), and wired `onMouseMove` / `onMouseLeave` on `<header>`.
   - Redesigned the blue stealth LED tube with a noticeably dimmer standby state at rest (`--led-boost: 0` — deep muted blue glass `#3c7ea6 → #164f85 → #0a2b52` with minimal `5px` outer shadow) and a GPU-composited `.nixie-blue-led-active` core + `.nixie-led-halo` overlay whose opacity ramps smoothly from `0 → 1` as the cursor approaches `<NixieClock />` (`maxRange = 340px`).
   - Preserved reduced-motion behavior (`reduceMotion === 'always'` or OS `prefers-reduced-motion: reduce`), hiding the spotlight and keeping a balanced static blue LED glow (`0.55` core / `0.35` halo).

2. **Pixel-Aligned New Playthrough Profile Inputs (`src/components/ProfileSwitcher.tsx`, `src/components/DifficultySelect.tsx`)**
   - Unified the **Name** `<input>` and **Difficulty** `<DifficultySelect />` across the create form, edit form, and `OnboardingProfileModal` with identical `flex flex-col gap-1.5 text-xs` wrappers, `leading-4` labels, and matching `h-10` (`40px`) control heights (`items-start` grid alignment).
   - Preserved all hover effects (glowing outline on Name hover, option highlights on Difficulty hover, underlined glowing `New Game+` checkbox label).

3. **3-State Canva Lock — Full Lock `Duplicate` Guard & Tooltips (`src/components/ProfileSwitcher.tsx`, `src/store/useProgressStore.ts`)**
   - Blocked `Duplicate` when `lockState === 'locked'` both in the UI (`disabled={isFullyLocked}`) and inside `useProgressStore.duplicateProfile` (with an informative warning toast).
   - Kept `Duplicate` enabled in `unlocked` and `protected` states (creating an unlocked copy).
   - Updated the singular lock toggle tooltips (`"Unlocked — Click to protect profile"`, `"Protected (Edit Allowed) — Click to fully lock"`, `"Fully Locked — Click to unlock"`).

## Verification
- `npx.cmd tsc --noEmit` passed with 0 errors.
- `npm.cmd run build` passed cleanly.
- `npm.cmd run tauri dev` compiled and launched cleanly.
