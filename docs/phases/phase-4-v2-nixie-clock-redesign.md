# Phase 4 v2 — Artyom's Nixie-Watch Clock Redesign

> **Supersedes / Extends:** [phase-4-home-analytics.md](file:///c:/Programming/projects/app-dev/metro-exodus-companion/docs/phases/phase-4-home-analytics.md) (preserved untouched per the Standing Phase Versioning Rule).

## Summary of Changes

1. **Offline Digital Display Font (`dseg` — `DSEG7-Classic`) & Tall Elongated Digits**
   - Installed the local open-source `dseg` npm package (`dseg/css/dseg.css`, bundled offline into `dist/assets/` as `.woff2` — zero external CDN or Google Fonts requests).
   - Applied `"DSEG7-Classic"` with `tabular-nums` and vertical elongation (`transform: scaleY(1.26) scaleX(0.9)`) to match the tall, narrow proportions of Nixie/digital watch numerals, paired with a faint unlit `8` cathode ghost behind each active digit.

2. **6 Individual Glass Cylinder Tubes, Glowing Colons, Blue Stealth LED & PCB Circuit Traces ([NixieClock.tsx](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/components/NixieClock.tsx), [theme.css](file:///c:/Programming/projects/app-dev/metro-exodus-companion/src/styles/theme.css))**
   - Replaced the rectangular digit boxes with 6 tall vertical rounded cylinder/capsule glass tubes grouped in pairs (`[H][H] : [M][M] : [S][S]`), featuring rounded glass caps, left/top specular reflections, a faint dark wire-mesh cathode grid texture, and warm inner amber glow at the top and bottom edges.
   - Replaced text colons with stacked glowing orange-amber circular colon dots (`nixie-colon-dot`) between `HH`, `MM`, and `SS`.
   - Replaced the `"ARTYOM // NIXIE"` text label with Artyom's horizontal glowing blue/cyan glass stealth LED tube mounted between brushed metallic cylindrical end-caps/brackets at the top of the housing, casting a soft radial cyan glow onto the upper bezel.
   - Added a low-contrast inline SVG PCB circuit-trace background (angled wiring paths, solder pads/vias, and conduit lines) across the housing.

3. **Lightened Housing Background (`#14161B`)**
   - Updated `.nixie-watch-housing` background from `#0a0b0e` to `#14161b` with subtle layered cyan/amber radial depth so the circuit traces, metallic LED brackets, and glass tube rims stand out cleanly.

4. **Preserved Everything Else**
   - Kept top-right header placement, `HH:MM:SS` live ticking, weekday/date readout, `prefers-reduced-motion` static separator support, and `setInterval` unmount cleanup intact; left all other `HomeTab` and `ObtainableRow.tsx` code untouched.

## Verification
- `npx.cmd tsc --noEmit` passed with 0 errors.
- `npm.cmd run build` passed cleanly and bundled local `DSEG7Classic-*.woff2` assets offline.
- `npm.cmd run tauri dev` compiled and launched cleanly.
