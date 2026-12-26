# Phase 0 — Tauri v2 & Workspace Scaffold

**Status:** Completed & Committed  
**Spec Reference:** `docs/project-architecture.md` (`[ARC-03]`, `[ARC-06]`, `[ARC-07]`, `[ARC-08]`)

## Summary
Initialized the local-first **Tauri v2 + React 19 + TypeScript + Vite + Tailwind CSS v4** desktop application shell with a dark frameless native Windows window, custom draggable title bar, offline typography, Nixie-amber Metro design tokens, and the target repository folder layout.

## Files Created / Modified
- **Repo Hygiene & Layout**
  - `.gitignore` (excludes `node_modules/`, `dist/`, `src-tauri/target/`, `src-tauri/gen/schemas/`, env files, logs, OS/editor files)
  - Empty target folders preserved via `.gitkeep`: `src/types/`, `src/data/maps/`, `src/store/`, `src/services/`, `src/tabs/`, `public/assets/maps/`, `public/assets/icons/`, `public/assets/guides/`, `scripts/`
- **Frontend Configuration**
  - `package.json` — scripts (`dev`, `build`, `preview`, `typecheck`, `tauri`) and dependencies
  - `tsconfig.json`, `tsconfig.node.json` — strict TypeScript config
  - `vite.config.ts` — Vite dev server on `http://localhost:1420` (`strictPort: true`) with `@vitejs/plugin-react` and `@tailwindcss/vite`
  - `index.html` — dark inline background (`#0E0F12`) preventing white flash on startup
  - `src/vite-env.d.ts` — Vite client type declarations for CSS side-effect imports
- **Tauri v2 Native Shell (`src-tauri/`)**
  - `src-tauri/Cargo.toml`, `src-tauri/build.rs`, `src-tauri/src/main.rs`, `src-tauri/src/lib.rs`
  - `src-tauri/tauri.conf.json` — frameless dark window (`decorations: false`, `backgroundColor: "#0E0F12"`, `theme: "Dark"`, `shadow: true`, `1280×800`, min `960×640`)
  - `src-tauri/capabilities/default.json` — explicit window permissions (`allow-minimize`, `allow-maximize`, `allow-unmaximize`, `allow-toggle-maximize`, `allow-close`, `allow-is-maximized`, `allow-start-dragging`)
  - `src-tauri/icons/*` — full Tauri v2 icon set generated from a dark `#0E0F12` + Nixie-amber Aurora emblem
- **Styling & Window Chrome**
  - `src/styles/theme.css` — Tailwind v4 `@theme` + `:root` tokens (`[ARC-06]`/`[ARC-07]`), Nixie-glow progress bar styles, category pill styles, keyframes, dark scrollbars, focus rings, and `prefers-reduced-motion` overrides
  - `src/components/TitleBar.tsx` — 44px custom dark frameless window bar (`data-tauri-drag-region`, double-click maximize/restore, Minimize/Maximize/Close controls, safe no-op in browser preview)
  - `src/App.tsx`, `src/main.tsx` — offline `@fontsource/inter` & `@fontsource/jetbrains-mono` font imports and minimal Phase 0 token/shell verification card (no placeholder tabs)

## Key Technical Decisions
- **React 19 + React-Leaflet Compatibility:** Installed `react-leaflet@^5` (v4 does not support React 19).
- **Offline Typography:** Bundled `Inter` and `JetBrains Mono` locally via `@fontsource/inter` and `@fontsource/jetbrains-mono` (weights 400–700) so fonts work 100% offline.
- **Tailwind CSS v4:** Configured via `@tailwindcss/vite` plugin and `@import "tailwindcss";` in `src/styles/theme.css`.
- **Windows PowerShell ExecutionPolicy:** `npm.ps1` and `npx.ps1` are blocked on the host machine; always invoke `npm.cmd` and `npx.cmd` in PowerShell.

## Verification Results
- `npm.cmd run typecheck` — passed (0 errors)
- `npm.cmd run build` — passed (`dist/` built with bundled local `.woff2` fonts)
- `cargo build --manifest-path src-tauri/Cargo.toml` — passed (0 errors, 0 warnings)
- `npm run dev` (Vite probe) — `HTTP 200` on `http://localhost:1420/`
- `npm.cmd run tauri dev` — launched frameless dark native window cleanly (`target\debug\metro-exodus-companion.exe`)
