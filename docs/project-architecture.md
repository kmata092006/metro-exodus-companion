# **`AURORA FIELD DOSSIER // PROJECT ARCHITECTURE & DESIGN SPEC`**

**METRO EXODUS COMPANION APP**

**Classification:** Technical Architecture, Data Contracts & HCI UI/UX Specification  
**Target Execution:** Antigravity Coding Agent Handoff Reference  
**Platform Pipeline:** Direct Tauri v2 Desktop App (Windows .exe / .msi) — Built on React \+ TypeScript \+ Vite with Mobile-Ready Responsive Architecture  
---

# **`[ARC-01] ARCHITECTURE PHILOSOPHY & PLATFORM PIPELINE`**

The application uses a **Local-First, Client-Side Layered Architecture**—the industry standard for modern desktop utilities and game launchers—eliminating the need for any remote backend or local database server (such as Laravel or MySQL). All game catalogs, map images, icons, and save data live locally on the user's machine for instant startup and 100% offline reliability.  
**Four-Layer Separation of Concerns:**

* **Static Catalog Layer (**`src/data/` **&** `public/assets/`**):** Read-only JSON catalogs for chapters, obtainables, map pins, map-only POIs, and achievements, alongside locally bundled map PNGs and custom icons.  
* **Central Reactive State Layer (**`src/store/`**):** A single Zustand store managing active playthrough state, global achievements, and map preferences—providing automatic, real-time two-way synchronization between Tab 1 and Tab 2\.  
* **Service Layer (**`src/services/`**):** Isolated modules handling local persistence, JSON backup Export/Import, coordinate conversion, and a future storefront sync adapter so storage or external APIs can evolve without touching UI code.  
* **Presentation Layer (**`src/tabs/` **&** `src/components/`**):** Modular React views and reusable modern-launcher UI components styled with Tailwind CSS.

**Build & Deployment Pipeline (Tauri v2 from Day 1):**

* **Live Browser Preview (**`npm run dev`**):** Instant hot-reload in Chrome/Edge at localhost for rapid layout, CSS, and DevTools iteration.  
* **Native Desktop Dev Window (**`npm run tauri dev`**):** Live testing inside a real frameless Windows WebView2 app window.  
* **Production Windows Installer (**`npm run tauri build`**):** Compiles frontend assets and wraps them into a lightweight (\~10–20 MB), low-RAM native Windows `.exe` / `.msi` installer.  
* **Future Mobile Extensibility (Roadmap):** Because Tauri v2 natively supports Android and iOS build targets (`npx tauri android init` / `ios init`), the exact same React, Zustand, Tailwind, and Leaflet codebase can be packaged for mobile later without a rewrite, provided the responsive and touch-accessibility guardrails in \[ARC-06\] are followed from Day 1\.

# **`[ARC-02] LOCKED TECHNOLOGY STACK & PREREQUISITES`**

| `Layer` | `Selected Technology` | `Role & Rationale` |
| :---- | :---- | :---- |
| **Desktop Shell** | Tauri v2 (Rust \+ Windows WebView2) | Native frameless Windows window, minimal RAM usage while gaming, local AppData file access, zero CORS blocks for future Steam/Epic API sync, and native .exe/.msi packaging. |
| **Frontend Core** | React 19 \+ TypeScript \+ Vite | Component-driven UI with fast builds; strict TypeScript contracts prevent ID mismatches, coordinate bugs, and schema drift during Antigravity execution. |
| **Styling System** | Tailwind CSS | Utility-first styling enabling custom modern-launcher dark surfaces, Nixie-amber Metro tokens, responsive breakpoints, and smooth transitions. |
| **Interactive Map** | Leaflet \+ React-Leaflet | Native flat pixel-coordinate space (`L.CRS.Simple`) \+ `L.imageOverlay` matching Fandom's interactive map engine 1:1 with offline local artwork. |
| **State & Sync** | Zustand (with persist middleware) | Lightweight reactive global store powering instant Tab 1 to Tab 2 sync, bundled pin rollups, playthrough profile switching, and automatic persistence. |
| **Iconography** | Lucide React \+ Local Wiki Icons | Crisp vector UI controls (tabs, filters, search, backups) paired with locally bundled Metro map marker icons. |
| **Data & Saves** | Static JSON \+ Local Persistence | Zero database server required. Game catalogs stay in version-controlled JSON; user saves auto-persist to `localStorage` / Tauri AppData with one-click JSON Export/Import backups. |

**One-Time Windows Development Prerequisites:**

* **Node.js (LTS):** Runs Vite, TypeScript compiler, and `npm` scripts.  
* **Git:** Mandatory version control for committing clean milestones between Antigravity build phases.  
* **Rust Toolchain (**`rustup`**) \+ Visual Studio C++ Build Tools** (*Desktop development with C++* workload): Required once on Windows for compiling Tauri's native `.exe` shell.

# **`[ARC-03] REPOSITORY & PROJECT FOLDER STRUCTURE`**

```
metro-exodus-companion/
├── scripts/                     # One-off parser to extract JSON & download map PNGs/icons from saved wiki HTMLs
├── public/
│   └── assets/
│       ├── maps/                # Local overlays: volga.png, yamantau.png, caspian.png, taiga.png, dead-city.png, vladivostok.png
│       ├── icons/               # Local map marker icons (diaries, postcards, upgrades, POIs)
│       └── guides/              # Reserved directory for future item & map pin screenshot guides
├── src/
│   ├── types/                   # Strict TypeScript contracts (catalog.ts, map.ts, save.ts)
│   ├── data/
│   │   ├── chapters.json        # Complete 14-level roster (Base Game + 2 DLCs, hasMap flags)
│   │   ├── items.json           # Master Tab 1 catalog (collectibles, weapon mods w/ weapon tags, suit upgrades)
│   │   ├── achievements.json    # Base Game + DLC achievements with stable storefront ID slots
│   │   └── maps/                # Cleaned per-region map datasets (volga.json ... vladivostok.json)
│   ├── store/
│   │   └── useProgressStore.ts  # Central Zustand store (profiles, obtainedItems, global achievements, mapPrefs, mapFocusTarget)
│   ├── services/
│   │   ├── storageService.ts    # Auto-save persistence adapter (localStorage / Tauri AppData progress.json)
│   │   ├── backupService.ts     # One-click Export & validated Import for portable .json save backups
│   │   ├── mapCoords.ts         # Converts wiki [x, y] (bottom-left) to Leaflet [y, x] + bounds utilities
│   │   └── storefrontSync.ts    # Phase 2 placeholder interface for Steam / Epic Games Store achievement sync
│   ├── components/              # Shared launcher chrome (TitleBar, SidebarNav, ProfileSwitcher, NixieProgressBar, CategoryPill, BackupModal, ToastHost)
│   ├── tabs/
│   │   ├── ObtainablesTab/      # Tab 1: Global search, chapter/category/weapon/status filters, item cards, Locate on Map action
│   │   ├── InteractiveMapTab/   # Tab 2: Base|DLC pills, linear-chapter banner, Leaflet canvas, bundled pin popups, collapsible right POI/inspector drawer
│   │   └── AchievementsTab/     # Tab 3: Global achievement progress, Base/DLC splits, manual toggles, missable filter
│   ├── styles/
│   │   └── theme.css            # Custom CSS variables, Nixie-glow keyframes, subtle scrollbars, reduced-motion overrides
│   ├── App.tsx
│   └── main.tsx
├── src-tauri/                   # Tauri v2 native config (tauri.conf.json, icons, window settings, Rust shell)
└── package.json
```

# **`[ARC-04] UNIFIED DATA CONTRACTS (JSON SCHEMAS)`**

No SQL or external database is used. Static catalogs live in `src/data/*.json` and link cleanly to user progress via stable string IDs. Antigravity must implement these exact TypeScript interfaces inside `src/types/` so Tab 1, Tab 2, Tab 3, and save files stay strictly synchronized.

```ts
export type GameSegment = 'base' | 'dlc';

export type ItemCategory =
  | 'diary'
  | 'postcard'
  | 'sheet_music'
  | 'side_item'
  | 'weapon_upgrade'
  | 'suit_upgrade';

export type PoiCategory =
  | 'safehouse'
  | 'craft_bench'
  | 'rowboat'
  | 'motorboat'
  | 'bandit_camp'
  | 'mutant_nest'
  | 'wolf_den'
  | 'bonfire';

export interface Chapter {
  id: string;                      // e.g. 'the-volga', 'yamantau', 'the-two-colonels'
  name: string;
  segment: GameSegment;
  order: number;                   // Canonical campaign & DLC progression order
  hasMap: boolean;                 // false for linear chapters -> drives Tab 2 advisory banner
  mapId?: string;
}

export interface ObtainableItem {
  id: string;                      // Stable unique key, e.g. 'volga-mod-kalash-nv'
  chapterId: string;
  category: ItemCategory;
  name: string;
  description: string;
  weapon?: string;                 // Optional gun tag for weapon_upgrade filtering (e.g. 'Kalash', 'Ashot', 'Shambler', 'Tikhar')
  missableNote?: string;           // e.g. 'Flip control panel lights first to reveal Diary Page 2'
  pinId?: string;                  // Reverse-link enabling Tab 1 'Locate on Map' jump to Tab 2
  screenshotPath?: string;         // Reserved slot for future screenshot guide image
}

export interface MapPin {
  id: string;                      // e.g. 'volga-pin-14'
  x: number;                       // Raw wiki pixel X (bottom-left origin)
  y: number;                       // Raw wiki pixel Y (bottom-left origin)
  category: ItemCategory;
  title: string;
  description?: string;
  itemIds: string[];               // 1 ID = standard pin; 2+ IDs = bundled multi-item pin
  screenshotPath?: string;         // Reserved slot for future map popup screenshot guide
}

export interface MapPoi {
  id: string;                      // Map-only reference POI; strictly excluded from Tab 1 & completion totals
  x: number;
  y: number;
  category: PoiCategory;
  title: string;
  description?: string;
}

export interface RegionMapData {
  id: string;                      // e.g. 'the-volga', 'vladivostok'
  chapterId: string;
  name: string;
  segment: GameSegment;            // Drives Base Game | DLC pill divider in Tab 2
  bounds: [number, number];        // [2048, 2048] for base maps; [1024, 1024] for Vladivostok
  imagePath: string;               // e.g. '/assets/maps/volga.png'
  pins: MapPin[];
  pois: MapPoi[];
}

export interface Achievement {
  id: string;
  storefrontIds?: {
    steamApiName?: string;         // Reserved for Phase 2 Steam Web API sync
    epicId?: string;               // Reserved for Phase 2 Epic Games Store sync
  };
  segment: GameSegment;
  chapterId?: string;
  name: string;
  description: string;
  isMissable?: boolean;
}

export interface PlaythroughProfile {
  id: string;                      // e.g. 'run-1-ranger-hardcore'
  name: string;                    // Display name in top-bar switcher
  difficulty?: string;             // e.g. 'Ranger Hardcore', 'Hardcore', 'Normal'
  isNewGamePlus?: boolean;
  createdAt: string;
  obtainedItems: Record<string, boolean>; // Per-playthrough Tab 1 & Tab 2 progress
}

export interface UserProgressSave {
  schemaVersion: number;           // Enables safe future migrations
  updatedAt: string;
  activeProfileId: string;         // Currently selected playthrough profile
  profiles: Record<string, PlaythroughProfile>;
  unlockedAchievements: Record<string, boolean>; // Global account-wide Tab 3 progress
  mapPrefs: {
    activeMapId: string;
    hideCompletedPins: boolean;
    visibleItemCategories: ItemCategory[];
    visiblePoiCategories: PoiCategory[];
  };
}
```

# **`[ARC-05] CORE APPLICATION MECHANICS & DATA FLOWS`**

* **Playthrough Profiles (Per-Run vs. Global Split):**  
  * **Tab 1 & Tab 2 (Per-Playthrough):** Switching `activeProfileId` via the top-bar Profile Switcher instantly swaps all checklists and map pin completion states to that specific run (e.g., *Run 1 — Ranger Hardcore* vs. *Run 2 — New Game+*). Users can create, rename, duplicate, reset, or delete profiles.  
  * **Tab 3 (Global Account-Wide):** Achievements live at the root of `UserProgressSave` so unlocked achievements persist across all playthrough profiles.  
* **Two-Way Sync & Bundled Pin Rollups:**  
  * Both Tab 1 and Tab 2 subscribe to the active profile's `obtainedItems` record in `useProgressStore`.  
  * Standard pins (`itemIds.length === 1`) toggle directly between active and completed states.  
  * Bundled pins (`itemIds.length > 1`) calculate progress dynamically (`obtainedCount / itemIds.length`), displaying individual checkboxes inside the pin popup/inspector, showing a partial-progress badge (e.g., `2/3`), and automatically transitioning the map marker to its completed state once every linked item is checked.  
* **"Locate on Map" Cross-Tab Navigation:**  
  * Every mapped `ObtainableItem` carries a `pinId`. Clicking **"Locate on Map"** on a Tab 1 card writes a `mapFocusTarget` (`{ mapId, pinId }`) to the store, switches cleanly to Tab 2, activates the matching region map, smoothly pans/zooms (`flyTo`) to the pin coordinates, triggers a radar highlight pulse on the marker, and opens its detail drawer/popup.  
* **Coordinate & Bounds Normalization (**`mapCoords.ts`**):**  
  * Raw Fandom coordinates use `[x, y]` with a `bottom-left` origin; Leaflet `L.CRS.Simple` expects `[lat, lng]` \= `[y, x]`. `mapCoords.ts` swaps coordinate pairs centrally and sets overlay bounds to `[[0, 0], [height, width]]` so 2048 x 2048 base maps and 1024 x 1024 Vladivostok align with pixel accuracy.  
* **Auto-Save Persistence & Portable Backups:**  
  * Every toggle auto-saves immediately via `storageService.ts`—closing the app never loses progress.  
  * `backupService.ts` provides one-click **Export Progress (.json)** (bundling all profiles \+ global achievements) and **Import Progress (.json)** with strict schema validation and confirmation before overwriting local state.

# **`[ARC-06] HCI-DRIVEN UI/UX DESIGN SYSTEM & MODERN LAUNCHER AESTHETIC`**

The interface blends the crisp, spacious polish of flagship modern game launchers (**WAND** and **Epic Games Launcher**) with authentic *Metro Exodus* Spartan/Nixie-tube visual DNA—delivering an app that looks professional, stays readable alongside gameplay, and adheres to established Human-Computer Interaction (HCI) standards.

## **1\. LAUNCHER SHELL & SPATIAL LAYOUT**

* **Custom Frameless Window Bar (Top Chrome):** Integrated dark Tauri window header with app emblem, centered pill global search bar, active **Playthrough Profile Switcher** pill, compact overall progress badge, Backup/Settings button, and custom minimize/maximize/close controls.  
* **Slim Left Navigation Sidebar (WAND-Style):** Fixed vertical rail with icon \+ label links for the 3 core tabs (**Obtainables**, **Interactive Map**, **Achievements**), plus quick-jump region shortcuts and a subtle Base Game / DLC summary footer.  
* **Elevated Main Workspace:** Matte dark container with generous 16px–24px breathing room, soft 12px–16px rounded cards, and crisp 1px hairline borders.  
* **Collapsible Right Inspector Drawer on Tab 2 (Epic-Style):** Keeps the map canvas huge and unobstructed while housing toggleable POI reference layers, category filters, and detailed bundled-pin checklists (plus future screenshot guide previews).

## **2\. VISUAL DESIGN TOKENS (MODERN DARK LAUNCHER \+ METRO NIXIE DNA)**

| `Token / Role` | `Value` | `Usage` |
| :---- | :---- | :---- |
| **Outer Window Chrome** | `#0E0F12` | Frameless top bar and outer application shell. |
| **Sidebar & Secondary Panel** | `#14161B` | Left navigation rail and collapsible right map inspector. |
| **Elevated Card / Container** | `#1B1E25` | Item cards, achievement rows, filter bars, and modal bodies. |
| **Card Hover / Active Surface** | `#232732` | Subtle luminance lift on hover/selection for tactile clarity. |
| **Hairline Structural Border** | `#2A2F3A` | Clean 1px dividers and card outlines (no harsh heavy boxes). |
| **Primary Accent (Nixie Amber)** | `#E59A3C` | Active tab indicators, Nixie progress bar glow, and primary focus highlights. |
| **Secondary Accent (Spartan Rust)** | `#D4622A` | Active pills, secondary buttons, and Metro-themed gradient endpoints. |
| **Completed State (Tactical Olive)** | `#4E9F58 / #5F7A3D` | 100% progress bar fill, checked badges, and subtle completion accents. |
| **Missable / Warning Accent** | `#E05252` | High-visibility Missable pills and conditional spawn alerts (e.g., Yamantau lights). |
| **Category Pill Palette** | Distinct muted-glow tints | Consistent color-coded pills across Tab 1 & Tab 2: Diaries (Warm Amber), Postcards (Teal/Cyan), Sheet Music (Violet), Weapon Mods (Steel Blue), Suit Upgrades (Emerald), Side Items (Gold), DLC Tag (Indigo/Copper). |
| **Typography Pairing** | Inter \+ JetBrains Mono | Inter (rem scale) for crisp UI labels/descriptions; JetBrains Mono for Nixie counters (14 / 19), coordinates, and technical tags. |

## **3\. CORE HCI PRINCIPLES & INDUSTRY USABILITY GUARDRAILS**

Antigravity must enforce these HCI principles across every screen:

* **Visibility of System Status (Nielsen \#1):** Live Nixie-glow progress bars per chapter and globally, explicit `x/y` completion counters on bundled map pins, subtle "Saved" state indicators, and a clean dismissible/collapsible advisory strip in Tab 2 explaining that linear chapters without clipboard maps (*Moscow, Winter, Spring, Summer, Autumn, The Two Colonels*) are tracked in Tab 1\.  
* **Match Between System & Real World (Nielsen \#2):** Canonical campaign ordering, authentic *Metro Exodus* weapon/item terminology, a clear vertical divider separating **Base Game Maps \| DLC Maps** in the Tab 2 pill header, and familiar launcher navigation patterns.  
* **User Control & Freedom (Nielsen \#3):** Instant reversible checkbox toggles, one-click **"Reset Filters"** button when filters return zero matches, undo toast notifications for destructive/bulk actions, and full user ownership via JSON Export/Import.  
* **Consistency & Standards (Nielsen \#4):** Strict 4px/8px spacing grid, unified icon \+ color-coded pill mapping shared identically between Tab 1 cards and Tab 2 pins, and predictable modal/button placement across all views.  
* **Error Prevention (Nielsen \#5):** Confirmation prompts before deleting/resetting a playthrough profile or overwriting data on Backup Import; strict JSON validation with human-readable error feedback if a corrupted file is uploaded.  
* **Recognition Rather Than Recall (Nielsen \#6):** Live search across item names/descriptions, explicit weapon tags (`Kalash`, `Ashot`, `Shambler`, `Tikhar`) on attachment cards, inline Missable callouts, and **"Locate on Map"** jump buttons so users never have to memorize pickup spots.  
* **Fitts's Law & Hick's Law (Interaction Efficiency):** Minimum 40px–44px interactive hitboxes on checkboxes, filter pills, and sidebar links; segmented filter groups and a collapsible map layer drawer so users aren't overwhelmed by controls while scanning a map.  
* **Accessibility & Future Mobile Readiness (WCAG AA):** High-contrast text (\>= 4.5:1 contrast ratio), `rem`\-based typography so OS/mobile font scaling works cleanly, flexible auto-wrapping card heights (never fixed pixel heights that clip text), visible keyboard focus rings, full keyboard navigation, and **zero hover-only essential information** (all details accessible via click/tap for future touchscreens).

# **`[ARC-07] MICRO-INTERACTIONS, MOTION & SPECIAL EFFECTS SPECIFICATION`**

Polished, purposeful micro-interactions elevate the companion from a static checklist to a flagship desktop app while remaining snappy (150ms–300ms durations) and respecting `prefers-reduced-motion`:

* **Nixie-Glow Colored Progress Bars:**  
  * Smooth animated width fills (`300ms cubic-bezier(0.22, 1, 0.36, 1)`) styled with rich multi-stop color gradients (Spartan Rust `#D4622A` \-\> Nixie Amber `#E59A3C`) and a soft warm outer glow (`box-shadow`) reminiscent of Artyom's Nixie watch.  
  * Dynamic state shift: transitions smoothly to a crisp Tactical Emerald/Olive glow when a chapter, category, or DLC hits **100% completion**, paired with subtle tabular-number counter transitions (`font-variant-numeric: tabular-nums`) so digits never jitter.  
* **Tactile Button, Pill & Card Hover Effects:**  
  * Cards lift gently on hover (`translateY(-1px)`) with a subtle border highlight (`#2A2F3A` \-\> `#3E4656`) and faint inner top-edge sheen.  
  * Buttons and filter pills feature smooth 150ms background/border color transitions, subtle glow outlines on active selection, and crisp tactile press feedback (`scale(0.98)` on `:active`).  
* **Color-Coded Pill Badges & Missable Callouts:**  
  * Distinct tinted translucent pills (e.g., 15% fill \+ 40% border \+ bright legible text) matching the user's preferred checklist pill aesthetic for quick visual scanning across postcards, diaries, weapon mods, suit upgrades, DLC tags, and Missable alerts.  
* **Checkbox & Completion Feedback:**  
  * Custom animated checkbox with a snappy pop-in SVG checkmark stroke; completed rows transition smoothly to muted opacity with subtle strikethrough on titles so remaining items stand out immediately.  
  * Checking the final item inside a bundled pin or chapter triggers a brief, tasteful amber-to-olive completion highlight pulse.  
* **Interactive Map Motion & Visual Feedback:**  
  * **Locate on Map Glide:** Smooth Leaflet `flyTo` pan/zoom animation into the targeted pin, followed by a 2-second expanding Nixie-amber radar pulse ring around the marker so the eye locks on instantly.  
  * **Marker Interactivity:** Crisp hover scale (1.12x) with soft drop shadow; completed pins smoothly dim to 0.45 opacity (or vanish cleanly when *"Hide Completed"* is toggled); bundled pins render a crisp floating pill badge (`2/3`) directly on the marker corner.  
* **Smooth Panels, Modals & Toast Notifications:**  
  * Collapsible right inspector drawer slides cleanly (220ms ease-out); modals use subtle dark glassmorphism (`backdrop-filter: blur(8px)`) with fade+scale entrance; sleek bottom-right launcher-style toast notifications confirm profile switches, backup exports, and undoable actions.

# **`[ARC-08] PHASED IMPLEMENTATION ROADMAP (ANTIGRAVITY EXECUTION PLAN)`**

Build incrementally with a **Git commit after every verified milestone** so progress is safe and testable at each step.

| `Phase` | `Milestone Focus` | `Key Deliverables` | `Verification Gate` |
| :---- | :---- | :---- | :---- |
| **Phase 0** | Tauri v2 & Workspace Scaffold | Initialize Tauri v2 \+ Vite \+ React 19 \+ TypeScript \+ Tailwind \+ Leaflet \+ Zustand \+ Lucide; configure custom dark frameless window and theme CSS tokens. | `npm run dev` renders in browser and `npm run tauri dev` opens a dark themed native Windows window with working custom window controls. |
| **Phase 1** | Data Extraction, Cleanup & Local Assets | Run `scripts/` extractor on the 6 saved wiki HTML files; download all 6 map PNGs & marker icons to `public/assets/`; fix wiki typos/duplicates; build `chapters.json`, `items.json` (including weapon tags & linear chapters), `maps/*.json`, and `achievements.json`; manually plot Yamantau collectibles. | All 6 map overlays & icons load 100% locally with zero external URLs; TypeScript compiler passes strict schema validation on every JSON file. |
| **Phase 2** | State Store, Profiles & Launcher Shell | Implement `useProgressStore`, `storageService` auto-save, `backupService` (Export/Import JSON), Playthrough Profile Switcher, custom Top Bar, Left Sidebar, and Nixie-glow progress bar component. | Creating/switching profiles persists across full app restarts; Export/Import restores exact state cleanly. |
| **Phase 3** | Tab 1 — Obtainable Items Tracker | Build search bar, chapter/segment/category/weapon/status filters, color-coded pills, Missable callouts, animated checkboxes, chapter Nixie progress bars, and **"Locate on Map"** action buttons. | All filters combine accurately; linear chapters display properly; toggling items updates progress bars instantaneously. |
| **Phase 4** | Tab 2 — Standalone Interactive Map | Build `L.CRS.Simple` Leaflet canvas, `mapCoords.ts` normalization, **Base Game \| DLC** pill divider, linear-chapter advisory banner, collapsible right POI/inspector drawer, bundled multi-item pin popups (`x/y` rollups), and **Locate on Map** radar pulse animation. | Checking an item in Tab 1 updates its Tab 2 pin (and vice versa) immediately; POI toggles never affect Tab 1 completion totals; all 6 maps align accurately. |
| **Phase 5** | Tab 3 — Achievements Tracker | Populate Base Game \+ DLC achievements, global account-wide checkboxes, Base/DLC Nixie progress bars, search/missable filters, and `storefrontSync.ts` placeholder service. | Switching playthrough profiles preserves Tab 3 achievement unlocks globally; progress meters update live. |
| **Phase 6** | HCI Polish, Offline Audit & Windows Packaging | Audit contrast, keyboard navigation, `rem` scaling, hover/motion smoothness, and `prefers-reduced-motion`; test with Wi-Fi disabled; configure final app icons & installer metadata in `src-tauri/tauri.conf.json`; run `npm run tauri build`. | App runs 100% offline with zero broken assets; native Windows `.exe` / `.msi` installer builds and installs cleanly. |

