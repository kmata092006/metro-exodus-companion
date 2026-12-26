# Phase 3 v2 — Obtainables Inline Notes UX Fix

**Status:** Completed & Verified (Ready to Commit)  
**Builds on:** `docs/phases/phase-3-obtainables.md` (unchanged)  
**Active Spec:** `docs/project-architecture-v2.md`

## Summary
Reworked the inline per-item notes in `ObtainableRow.tsx` (shared by the Overall, Collectibles, and Gear & Mods views) to use a local draft/commit model instead of writing to the store on every keystroke.

## Changes (`src/tabs/ObtainablesTab/ObtainableRow.tsx`)
- **Draft vs. committed state:** local `isEditing` (default `false`) and `draftNote`. The store (`setItemNote`) is only written on commit.
- **Collapsed state:** a saved note renders as a compact read-only note strip (sticky-note icon) below the location hint with an **Edit Note** button; no saved note renders nothing and shows **+ Note**.
- **Opening:** clicking **+ Note** / **Edit Note** opens an auto-focused textbox pre-filled with the saved note.
- **Enter** trims and commits via `setItemNote` (an empty result removes the key from `itemNotes`, already handled by the store), then closes the textbox. **Escape** discards the draft and closes.
- **Blur while empty** auto-closes the textbox (nothing is committed).
- **Inline controls:** subtle Save (check) and Cancel (X) buttons using `onMouseDown={(e) => e.preventDefault()}` so blur doesn't swallow clicks.
- **No accidental checkbox toggles:** all note clicks and keystrokes call `stopPropagation()`.
- **Profile switch:** an effect keyed on `activeProfileId` discards any draft and closes the textbox, so unapplied text never leaks between profiles.

`useProgressStore.ts` required no changes.

## Verification
- `npx.cmd tsc --noEmit` — passed (0 errors)
- `npm.cmd run build` — passed (0 errors)
