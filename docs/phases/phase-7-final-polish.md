# Phase 7 — Final Polish Wishlist

> **Scope:** Executes `docs/temp/phase_7_prompt_for_grav.md` (Settings Overhaul, Profile Onboarding & 3-State Locks, Interactive Home Upgrades, and Backup ↔ Settings Return Routing). Global Search redesign and final Windows NSIS installer packaging move cleanly to **Phase 8**. All prior Phase 0–6 docs remain untouched per the Standing Phase Versioning Rule.

## Summary of Changes

### 1. Backup Modal ↔ Settings Return Routing (`src/App.tsx`, `src/components/BackupModal.tsx`, `src/components/SettingsModal.tsx`)
- Added `settingsReturnTarget: 'backup' | null` routing in `App.tsx`.
- Clicking **"Change in Settings"** inside `BackupModal` closes Backup, opens Settings straight to **Backups & Storage**, and remembers the return target.
- Closing Settings returns automatically to `BackupModal` **only** when opened from Backup; standalone Settings opens/closes normally.

### 2. Industry-Standard Grouped Settings Overhaul (`src/components/SettingsModal.tsx`, `src/services/autostartService.ts`, `src-tauri/`)
- Installed `@tauri-apps/plugin-autostart` + `tauri-plugin-autostart = "2"`, registered `tauri_plugin_autostart::init` in `src-tauri/src/lib.rs`, and added `autostart:allow-enable`, `autostart:allow-disable`, and `autostart:allow-is-enabled` in `src-tauri/capabilities/default.json` with a safe browser-dev fallback in `autostartService.ts`.
- Organized `SettingsModal.tsx` into a clean left-rail sectioned layout:
  1. **General & Startup:** *Preserve opened tab* (`preserveOpenedTab`) and *Run Aurora when computer starts* (live-synced with `autostartService`).
  2. **Appearance & Motion:** *Nixie Clock Format* (`24h` | `12h`) and *Reduce Motion Override* (`system` | `always`, mirrored via `:root[data-reduce-motion="always"]` in `theme.css` and `src/hooks/useReducedMotion.ts`).
  3. **Tracking & Defaults:** *Mask hidden achievements by default* (`defaultMaskHidden`, default `true`) and *Default map obtained pins mode* (`show` | `dim` | `hide`, default `'dim'`).
  4. **Backups & Storage:** Native export destination folder picker, Clear button, and *Save destination for future exports* checkbox.
  5. **Danger Zone:** *Reset All Aurora Data* with inline destructive confirmation calling `resetAllData()` and immediately triggering the fresh `NEW PLAYTHROUGH PROFILE` onboarding modal.
- Added `.interactive-label-hover` (underline + subtle Nixie-amber text glow) to clickable setting labels and checklist titles (`ObtainableRow.tsx`, `AchievementRow.tsx`).

### 3. Playthrough Profile Onboarding, Last-Profile Deletion & Canva-Style 3-State Lock (`src/components/ProfileSwitcher.tsx`, `src/components/DifficultySelect.tsx`, `src/components/ProfileLockIcon.tsx`, `src/store/useProgressStore.ts`, `src/services/backupService.ts`)
- **Fresh First-Run & Empty-Profile Onboarding:** `createInitialSave()` now starts with zero pre-seeded profiles (`profiles: {}`, `activeProfileId: ''`), automatically presenting the non-dismissible `OnboardingProfileModal` (**`NEW PLAYTHROUGH PROFILE`**) on first run, after *Reset All Aurora Data*, or after deleting the final remaining profile. Existing saved profiles in `localStorage` migrate seamlessly.
- **Last-Profile Deletion Allowed:** Removed the `profileList.length > 1` restriction so deleting the final profile is allowed (when unlocked) and immediately launches onboarding.
- **Create / Edit Form Polish:** Custom `DifficultySelect.tsx` dropdown with crisp cursor-hover option highlights, glowing hover outline (`.input-glow-hover`) on the Profile Name input, and underline + glow hover on the `New Game+ playthrough` label.
- **Singular 3-State Canva-Style Lock Toggle (`lockState?: 'unlocked' | 'protected' | 'locked'`):**
  1. `unlocked` — Gray `#8B949E`, `LockOpen` icon: full access.
  2. `protected` — Nixie Amber `#E59A3C`, custom inline SVG `LockPencilIcon` (padlock with pencil inside): blocks Reset & Delete while still allowing item/note edits and renaming.
  3. `locked` — Crimson `#E05252`, solid `Lock` icon: fully locked read-only across Obtainables, Map popups, notes, renaming, resetting, and deleting (duplicate creates an unlocked copy).
- Surfaced subtle `Protected` / `Read-Only` lock badges in `TitleBar.tsx` and `HomeTab/index.tsx`.
- Persisted and validated optional `lockState` and `appSettings` in `backupService.ts`.

### 4. Home Tab Interactive Upgrades (`src/tabs/HomeTab/`, `src/components/NixieClock.tsx`, `src/styles/theme.css`)
- **Header Cursor Spotlight & Reactive Nixie Blue Stealth LED:** Smooth pointer-tracking warm radial spotlight across the Home header `.dossier-panel`, dynamically brightening Artyom's blue stealth LED tube & cyan halo as the cursor approaches `<NixieClock />` (disabled under reduced motion; zero React re-renders per mousemove).
- **12h / 24h Clock Format:** `NixieClock.tsx` now follows `appSettings.clockFormat` with `AM`/`PM` indicator in 12-hour mode.
- **Category Breakdown Multi-Chart Toggle, Bouncy Hover & Responsive Pie/Donut:**
  - Added diagram-mode toggle (**Pie / Donut**, **Bar Chart**, **Radial Rings**), all custom offline SVG using exact category pill colors.
  - Added `ResizeObserver`-driven responsive switch in Pie/Donut mode: **Donut** with centered stats when compact (`< 340px`), **whole filled Pie (no hole)** with large bold side stats when wider (`>= 340px`).
  - Added bouncy spring hover (`cubic-bezier(0.34, 1.56, 0.64, 1)`), subtle matching outer glow, color-matched callout strip, and row-to-chart cross-highlighting.
- **Readiness Insights Polish:** Made the Missable Items list scrollable rendering **all** remaining missable items (no truncation), and horizontally centered `Base Left`, `DLC Left`, and `Field Notes` metric blocks while keeping inner text left-aligned.

## Verification
- `npx.cmd tsc --noEmit`: passed with 0 errors.
- `npm.cmd run build`: passed cleanly.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed cleanly.
- `npm.cmd run tauri dev`: compiled and launched cleanly.
