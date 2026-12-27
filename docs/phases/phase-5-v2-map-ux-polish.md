# Phase 5 v2 — Interactive Map UX Polish

> **Extends:** [phase-5-interactive-map.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-5-interactive-map.md) (preserved untouched per the Standing Phase Versioning Rule).

## Changes

1. **Map confined to its card / modal layering**
   - Added `.aurora-map-card` (`position: relative; z-index: 0; isolation: isolate; overflow: hidden`) in `theme.css` and applied it to the map card in `MapCanvas.tsx`, so Leaflet panes (z 200–1000), markers, popups and the custom zoom controls can never overlap app modals or toasts.
   - Raised `ProfileSwitcher`, `SettingsModal`, `BackupModal`, `ScopedResetModal` backdrops from `z-40` to `z-50`, and `ToastHost` from `z-50` to `z-[60]`.

2. **Dim is the guaranteed startup default (`useProgressStore.ts`)**
   - The persist `merge` now always hydrates `mapPrefs.obtainedPinsMode = 'dim'` (and `hideCompletedPins = false`); `show` / `hide` are session-only and never carried across restarts or migrated from old saves. Show / Dim / Hide remain freely switchable in-session.
   - Dimmed markers now use `opacity: 0.5` + `saturate(0.55)` with the Tactical Olive border/check badge so they are clearly distinct from unobtained pins.

3. **Responsive scaling + auto-center (`MapCanvas.tsx`)**
   - `MapContainer`: `zoomSnap={0.1}`, `zoomDelta={0.5}`, `minZoom={-4}`; max-bounds padding widened to 20% so fitted views are never clamped while panning stays free.
   - `ResizeObserver` (rAF-throttled) calls `invalidateSize({ animate: false })` then `fitBounds(bounds, { padding: [16, 16], animate: false })` on window resize/maximize and drawer collapse/expand (skipped while a `Locate on Map` `flyTo` is running).
   - Map is re-fitted and centered on every load, region switch and return to the Map tab (unless a `mapFocusTarget` flyTo takes over). Reset View uses the same `[16, 16]` padding.

4. **Drawer hover highlights (`MapControlsDrawer.tsx`)**
   - Show/Dim/Hide: all buttons share size/shape (1px border); unselected ones get a surface tint + brighter border + text contrast on hover, distinct from the selected state.
   - All/None controls, obtainable category rows, Shown/Hidden POI toggle, and reference layer rows now have `cursor-pointer`, elevated background tint, brighter border and smooth transitions on hover.

## Verification
- `npx.cmd tsc --noEmit` and `npm.cmd run build` pass with 0 errors.
- `npm.cmd run tauri dev` launched cleanly.
