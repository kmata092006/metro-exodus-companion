# Phase 6 — Achievements Tracker

> **Scope:** Executes Phase 6 from `docs/project-architecture-v2.md` (`[ARC-03]`–`[ARC-08]`). Prior phase docs (`phase-0` through `phase-5-v2`) remain untouched per the Standing Phase Versioning Rule.

## Summary of Changes

### 1. Enriched Achievements Catalog (`src/types/catalog.ts`, `scripts/generate-catalogs.mjs`, `scripts/validate-data.mjs`, `src/data/achievements.json`)
- Extended `Achievement` with `achievementGroup?: 'base' | 'ng_plus' | 'two_colonels' | 'sams_story'`, `locationGroup?: AchievementLocationGroup`, and `isHidden?: boolean`.
- Updated `scripts/generate-catalogs.mjs` to deterministically populate all 68 achievements (`49` Base Campaign, `3` New Game+, `8` The Two Colonels, `8` Sam's Story) across all 11 location/expansion buckets (`General / Any Chapter`, `Moscow`, `The Volga`, `Yamantau`, `The Caspian`, `Aurora / Summer`, `The Taiga`, `The Dead City`, `New Game+`, `The Two Colonels`, `Sam's Story`), flagging all `10` hidden achievements while preserving every stable `id` and `storefrontIds` slot.
- Extended `scripts/validate-data.mjs` to verify `achievementGroup`, `locationGroup`, `68` total achievements, and `10` hidden achievements.

### 2. Storefront Sync Placeholder Service (`src/services/storefrontSync.ts`)
- Created a clean, typed placeholder service defining `StorefrontProvider` (`'steam' | 'epic'`), `SyncStatus`, `StorefrontSyncResult`, `STOREFRONT_CONNECTORS`, and `syncStorefrontAchievements()` stub returning a structured `not_configured` response.
- Surfaced an honest, subtle `"Manual Tracking • Steam & Epic Sync Planned"` status pill in the Achievements header without fake login forms or dead buttons.

### 3. Global Store Actions & Breakdown Selectors (`src/store/useProgressStore.ts`, `src/store/progressStats.ts`)
- Kept `unlockedAchievements` strictly global / account-wide across all playthrough profiles.
- Added `resetAllAchievements()` with a 1-click **Undo** toast (never alters playthrough obtainables or notes).
- Added `computeAchievementsBreakdown()` returning live `overall`, `baseCampaign`, `ngPlus`, `twoColonels`, `samsStory`, `hidden`, and `missable` completion stats.

### 4. Achievements Tab UI (`src/tabs/AchievementsTab/`, `src/App.tsx`)
- **[src/tabs/AchievementsTab/index.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/AchievementsTab/index.tsx):**
  - Top `.dossier-panel` header with global account-wide tracking summary, Storefront Sync planned badge, right-aligned `Copy Summary` and `Reset Achievements` (backed by `ScopedResetModal` + Undo toast), overall `NixieProgressBar` (`X / 68`), and 4-card breakdown row (`Base Campaign`, `New Game+`, `The Two Colonels`, `Sam's Story`).
  - In-page search bar, segmented `All | Unlocked | Locked` status toggle, optional `Mask Hidden` toggle, dynamically counted Location/Chapter/Expansion filter pills, and `Hidden Only (10)` / `Missable Only` special filter toggles.
  - Section-grouped achievement list with live `X / Y unlocked` headers (Tactical Olive at 100%) and empty-state `Reset Filters` button.
- **[src/tabs/AchievementsTab/AchievementRow.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/tabs/AchievementsTab/AchievementRow.tsx):**
  - Interactive `.dossier-card-interactive` row (`role="checkbox"`, `Enter` / `Space` keyboard support) with Tactical Olive trophy/check indicator, color-coded group/location/Hidden/Missable pills, and optional spoiler masking for locked hidden achievements.
- **[src/App.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/App.tsx):**
  - Replaced the Phase 6 Achievements placeholder with `<AchievementsTab />`.

## Verification
- `node scripts/generate-catalogs.mjs` & `node scripts/validate-data.mjs`: passed with 0 errors (`68` achievements, `10` hidden).
- `npx.cmd tsc --noEmit`: passed with 0 errors.
- `npm.cmd run build`: passed cleanly.
- `npm.cmd run tauri dev`: compiled and launched cleanly.
