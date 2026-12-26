# Phase 3 v3 — Notes UX Cleanup & Clickable Profile Cards

> **Supersedes / Extends:** [phase-3-obtainables.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-3-obtainables.md) and [phase-3-v2-obtainables-notes-fix.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-3-v2-obtainables-notes-fix.md) (preserved untouched per the Standing Phase Versioning Rule).

## Summary of Changes

1. **Minimalist Notes Input (`src/tabs/ObtainablesTab/ObtainableRow.tsx`)**
   - Removed the inline Save (check) and Cancel (X) buttons inside the note input container so the textbox remains clean and uncluttered.
   - Preserved keyboard & blur lifecycle: `Enter` trims and commits (or deletes if empty) and closes the textbox; `Escape` discards draft changes and closes; `onBlur` auto-closes when empty; switching `activeProfileId` discards unapplied drafts and closes edit mode.

2. **One-Click Red `Delete Note` Button (`src/tabs/ObtainablesTab/ObtainableRow.tsx`)**
   - Rendered only when the active profile has a saved note (`hasNote`), stacked directly below the `Edit Note` button in the right-hand action column.
   - Styled with red text (`--pill-missable-text`) and a red `<X />` icon with a subtle red hover tint (`hover:bg-[var(--pill-missable-bg)]`) and no heavy border chrome.
   - Clicking calls `e.stopPropagation()` (preventing accidental item checkbox toggles), immediately clears the note via `onNoteChange(item.id, '')`, and closes edit mode if open.

3. **Clickable Inactive Profile Cards (`src/components/ProfileSwitcher.tsx`)**
   - Removed the separate `"Switch to Run"` button from inactive profile cards.
   - Made each inactive, non-editing profile card clickable as a whole (`role="button"`, `tabIndex={0}`, `.dossier-card-interactive`, `cursor-pointer`, hover border highlight) with `Enter` / `Space` keyboard support.
   - Added `e.stopPropagation()` to all nested `<form>` blocks, confirmation banners, and action buttons (`Rename`, `Duplicate`, `Reset`, `Delete`, `Cancel`, `Confirm Reset`, `Confirm Delete`) so interacting with card controls never triggers a profile switch.
   - Kept the active profile card badged `Active` and non-clickable as a switch target.

## Verification
- `npx.cmd tsc --noEmit` passed with 0 errors.
- `npm.cmd run build` passed cleanly.
- `npm.cmd run tauri dev` compiled and launched cleanly.
