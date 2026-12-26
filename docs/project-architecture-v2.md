# **`AURORA FIELD DOSSIER // PROJECT ARCHITECTURE`**

**METRO EXODUS COMPANION APP — TECHNICAL DESIGN & IMPLEMENTATION SPECIFICATION**

**Classification:** System Architecture, Engineering Design & UI/UX Specification  
**Coverage:** Complete Application Implementation (Base Game \+ *The Two Colonels* & *Sam's Story*)  
**Scope:** Technology stack, folder layout, strict JSON contracts, data flow mechanics, design system tokens, micro-interactions, and 8-phase execution plan.

# **`[ARC-01] ARCHITECTURAL GOALS & NON-FUNCTIONAL REQUIREMENTS`**

The architecture guarantees a resilient, local-first companion tool optimized for dual-monitor or alt-tab gameplay. Key requirements include 100% offline self-containment, sub-16ms reactive updates, strict separation between collectible progress and world reference POIs, and cross-session progress durability.

# **`[ARC-02] LOCKED TECHNOLOGY STACK & PREREQUISITES`**

| `Layer` | `Selected Technology` | `Architecture Rationale & Scope` |
| :---- | :---- | :---- |
| **Desktop Shell** | Tauri v2 (Rust Core) | Lightweight native desktop container utilizing OS WebView2. Leverages official Tauri v2 plugins (`@tauri-apps/plugin-dialog` and `@tauri-apps/plugin-fs`) for native Windows folder/Save As pickers and direct filesystem backup export. |
| **Frontend Framework** | React 19 \+ TypeScript \+ Vite | Blazing fast build pipeline with strict compile-time type safety across all catalog, map, and save-state interfaces. |
| **State Management** | Zustand v5 | Minimalistic store architecture powering real-time synchronization between the Obtainables checklists and Interactive Map pins. |
| **Mapping Engine** | Leaflet \+ React-Leaflet | High-performance flat coordinate canvas (`L.CRS.Simple`) rendering bundled high-res raster maps with zero external map-server latency. |
| **Styling System** | Tailwind CSS \+ Custom Theme Tokens | Metro Aurora aesthetic: deep charcoal panels, military olive badges, weathered parchment accents, and warm Nixie amber glows. |
| **Data & Saves** | Static JSON \+ LocalStorage / Filesystem | Static bundled data assets for catalog and map coordinates; automatic profile persistence with native Windows Save As / remembered folder export via Settings and drag-and-drop JSON import. |

# **`[ARC-03] REPOSITORY & PROJECT FOLDER STRUCTURE`**

The repository organizes data extraction, static assets, native desktop bindings, and frontend presentation cleanly:

```
metro-exodus-companion/
├── docs/
│   ├── project-blueprint.md     # Exported Product Blueprint reference
│   ├── project-architecture.md  # Exported Architecture & Design Spec reference
│   ├── HANDOFF.md               # Living "read this first" status file updated after every phase
│   ├── checklists/              # Reference standalone HTML checklists (Collectibles & Gear/Mods)
│   └── phases/                  # Per-phase changelogs (phase-0-scaffold.md, phase-1-data-assets.md, ...)
├── raw-wiki-maps/               # Saved Fandom HTML map sources for extraction
├── scripts/                     # Deterministic extraction, catalog generation & validation scripts
├── public/
│   └── assets/
│       ├── maps/                # Local overlays: volga.png, yamantau.png, caspian.png, taiga.png, dead-city.png, vladivostok.png
│       ├── icons/               # Local map marker icons (diaries, postcards, upgrades, POIs)
│       └── guides/              # Reserved directory for future item & map pin screenshot guides
├── src/
│   ├── types/                   # Strict TypeScript contracts (catalog.ts, map.ts, save.ts, index.ts)
│   ├── data/
│   │   ├── chapters.json        # Complete 14-level roster (Base Game + 2 DLCs, hasMap flags)
│   │   ├── items.json           # Master Tab 1 catalog (Collectibles + Gear & Mods w/ weapon/slot/tag metadata)
│   │   ├── achievements.json    # Base Game + DLC achievements with stable storefront ID slots
│   │   └── maps/                # Cleaned per-region map datasets (volga.json ... vladivostok.json)
│   ├── store/
│   │   ├── useProgressStore.ts  # Central Zustand store (profiles, itemNotes, global achievements, exportPrefs, mapPrefs, nav state)
│   │   └── progressStats.ts     # Pure memo-safe completion & analytics stat selectors
│   ├── services/
│   │   ├── storageService.ts    # Auto-save persistence adapter (localStorage / Tauri WebView2)
│   │   ├── backupService.ts     # Native Tauri dialog/fs Export (ask or saved folder) + schema-validated Import
│   │   ├── mapCoords.ts         # Converts wiki [x, y] (bottom-left) to Leaflet [y, x] + bounds utilities
│   │   └── storefrontSync.ts    # Phase 2 placeholder interface for Steam / Epic Games Store achievement sync
│   ├── components/              # Shared launcher chrome (TitleBar, SidebarNav, ProfileSwitcher, SettingsModal, BackupModal, NixieProgressBar, NixieClock, CategoryPill, ToastHost)
│   ├── tabs/
│   │   ├── HomeTab/             # Analytics Dashboard: Artyom's Nixie digital clock, charts/graphs, progress bars, Category & Status Pills legend
│   │   ├── ObtainablesTab/      # Overall Obtainables (cascading Collectibles vs. Gear & Mods filters) + nested Collectibles & Gear/Mods subtabs w/ personal notes & Locate on Map
│   │   ├── InteractiveMapTab/   # Base|DLC pills, linear-chapter banner, Leaflet canvas, bundled pin popups, collapsible right POI/inspector drawer
│   │   └── AchievementsTab/     # Global achievement progress, Chapter/DLC/NG+/Hidden filter pills with counts, manual toggles
│   ├── styles/
│   │   └── theme.css            # Custom CSS tokens, static .dossier-panel vs. .dossier-card-interactive, Nixie-glow & clock styles, reduced-motion overrides
│   ├── App.tsx
│   └── main.tsx
├── src-tauri/                   # Tauri v2 native config (tauri.conf.json w/ dragDropEnabled: false, capabilities, dialog/fs plugins, Rust shell)
└── package.json
```

# **`[ARC-04] UNIFIED DATA CONTRACTS (JSON SCHEMAS)`**

Strict TypeScript schemas validate all content, map pins, and saved progress state:

```ts
export type ItemCategory =
  | 'diary' | 'postcard' | 'sheet_music' | 'night_hunter_stash' | 'side_item'
  | 'base_weapon' | 'weapon_upgrade' | 'suit_upgrade';

export interface ObtainableItem {
  id: string;                    // e.g. 'volga-diary-01', 'caspian-mod-shambler-choke'
  chapterId: string;             // e.g. 'the-volga', 'moscow'
  category: ItemCategory;
  name: string;
  description: string;
  locationHint: string;
  mapPinId?: string;             // Link to map pin if mapped
  slot?: string;                 // e.g. 'Bracer', 'Helmet / Mask', 'Kalash Mod', 'Base Weapon'
  tag?: string;                  // e.g. 'Missable', 'Switch Required', 'Moral Point', 'Lord of War'
  guideImage?: string;
}

export interface PlaythroughProfile {
  id: string;
  name: string;
  createdAt: string;
  obtainedItems: Record<string, boolean>;
  itemNotes?: Record<string, string>; // Inline user notes per item
}

export interface UserProgressSave {
  version: 2;
  activeProfileId: string;
  profiles: PlaythroughProfile[];
  globalAchievements: Record<string, boolean>;
  exportPrefs: {
    exportFolder: string | null;
    rememberExportFolder: boolean;
  };
  mapPreferences: {
    hiddenPoiCategories: string[];
    selectedRegion: string;
  };
}

// UI Store Navigation State:
// activeTab: 'home' | 'obtainables' | 'map' | 'achievements'
// obtainablesSubtab: 'all' | 'collectibles' | 'gear-mods'
```

# **`[ARC-05] CORE APPLICATION MECHANICS & DATA FLOWS`**

The system implements reactive, decoupled data flows ensuring UI consistency and data integrity:

* **Obtainables Cascading Filters, Nested Subtabs & Per-Item Notes:**  
  * **Overall Obtainables View:** Top-level selector filters by **All**, **Collectibles**, or **Gear & Mods**; selecting either dynamically reveals its tailored secondary filter controls alongside completion status (*All / Obtained / Remaining*).  
  * **Collectibles Subtab:** Adopts the standalone Collectibles Checklist workflow—overall progress bar, 4-card breakdown (*Diaries, Postcards, Sheet Music, Stashes & Crew*), **Chapters & DLCs** filter pills, **Collectible Type** pills, achievement/missable tags, and inline per-profile `+ Note` editing.  
  * **Gear & Mods Subtab:** Adopts the standalone Suit, Utility & Weapon Mods Checklist workflow—overall progress bar, 4-card breakdown (*Main Suit & Utility, Base Weapons, Key & Rare Mods, Sam's Story Suit*), **Gear Category** pills (*Suit & Utility, Base Weapons, Weapon Mods*), **Chapters & DLCs** pills, weapon/slot badges, and inline notes.  
  * All subtabs share the exact same underlying `obtainedItems` state with Tab 2's Interactive Map so checking an item anywhere updates everywhere instantly.  
* **Auto-Save Persistence & Portable Backups (Settings & Drag-and-Drop Import):**  
  * **Settings Modal (SettingsModal.tsx):** Houses a **Backup Export Destination** path field with an inline **"Change..."** button (native Windows folder picker via `@tauri-apps/plugin-dialog`) and a checkbox below: **"Save destination for future exports (don't ask every time)"**.  
  * **Export Behavior:** When unchecked (or unset), clicking **Export JSON** opens the native Windows **Save As** dialog and displays a toast with the exact saved path. When checked with a saved folder, Export writes a timestamped `.json` directly into that folder without prompting and notifies the user of the exact saved path via toast.  
  * **Drag-and-Drop Import:** In `src-tauri/tauri.conf.json`, `"dragDropEnabled": false` is set on the main window so HTML5 drag-and-drop events reach WebView2 cleanly without Tauri swallowing them, enabling responsive visual drag-over feedback and reliable `.json` drops alongside the file picker.  
* **Deferred Search Redesign Note:** Global Search redesign is intentionally deferred to the final phase so search behavior, indexing, and routing can be tailored seamlessly across all completed tabs.

# **`[ARC-06] HCI-DRIVEN UI/UX DESIGN SYSTEM & MODERN LAUNCHER AESTHETIC`**

The visual interface balances immersive post-apocalyptic Metro atmosphere with high-contrast accessibility (WCAG AA):

* **1\. Launcher Shell & Spatial Layout:**  
  * **Custom Frameless Window Bar (Top Chrome):** Houses the **Settings** gear button alongside Backup/Import, Playthrough Profile Switcher, overall completion badge, centered search pill (to be refined in Phase 7), and custom window controls.  
  * **Slim Left Navigation Sidebar (WAND-Style):** Places **Home** at the top, followed by an expandable **Obtainables** nav item with a smooth dropdown revealing **Collectibles** and **Gear & Mods** subtabs, then **Interactive Map** and **Achievements**, plus Quick-Jump mapped region shortcuts and Base Game / DLC summary footer.  
  * **Home Analytics Dashboard:** Dedicated landing tab featuring analytical progress bars, charts, and graphs across chapters, item categories, Base vs. DLC, and achievements. Places a custom **Metro / Artyom's Nixie-watch digital clock** in the top-right corner of the main header container, and retains the color-coded **Category & Status Pills** inside the header as the visual color legend for charts and graphs.  
  * **Static Container vs. Interactive Card Affordance Split:** Strict separation between **non-clickable major layout panels** (`.dossier-panel` — calm matte surface with soft, subtle outer ambient shadow and NO bright hover border) and **genuinely clickable cards/rows** (`.dossier-card-interactive` — gentle hover lift, soft edge shadow, and subtle border highlight) so static sections never falsely signal clickability.  
  * **Interactive Map Drawer & Achievements Filters:** Collapsible right POI/inspector drawer on Tab 2; Tab 3 Achievements features Chapter/Location/DLC/New Game+/Hidden pill filters with live counts.

# **`[ARC-07] MICRO-INTERACTIONS, MOTION & SPECIAL EFFECTS SPECIFICATION`**

Tactile, contextual feedback brings the dossier to life while respecting user accessibility settings:

* **Tactile Affordances & Hover States:** Distinguishes static layout containers (`.dossier-panel`) from interactive cards/buttons (`.dossier-card-interactive` — subtle `translateY(-1px)` lift, border accent, and tactile press scaling).  
* **Artyom's Nixie-Watch Digital Clock:** Glowing amber monospace/segmented-style live digital clock in the Home header top-right with soft Nixie tube warmth and subtle separator pulse (static under `prefers-reduced-motion`).  
* **Active Import Drag-and-Drop Feedback:** Dragging a `.json` file over the Backup Import dropzone triggers a glowing Nixie-amber dashed border, warm tinted interior fill, subtle highlight, and clear drop prompt (using a drag-depth counter to eliminate child-element flicker).  
* **Smooth Sidebar Subtab Dropdown:** Clean animated expand/collapse reveal for the nested **Collectibles** and **Gear & Mods** subtabs under **Obtainables**.

# **`[ARC-08] PHASED IMPLEMENTATION ROADMAP (ANTIGRAVITY EXECUTION PLAN)`**

**Standing Phase Documentation Rule:** At the end of every phase, create/update `docs/phases/phase-<N>-<slug>.md` with a detailed changelog and refresh `docs/HANDOFF.md` so progress stays resumable across sessions or different AI tools.

| `Phase` | `Milestone Focus` | `Key Deliverables` | `Verification Gate` |
| :---- | :---- | :---- | :---- |
| **Phase 0** (*Done*) | Tauri v2 & Workspace Scaffold | Initialize Tauri v2 \+ Vite \+ React 19 \+ TypeScript \+ Tailwind \+ Leaflet \+ Zustand \+ Lucide; configure custom dark frameless window and theme CSS tokens. | `npm run dev` renders in browser and `npm run tauri dev` opens a dark themed native Windows window with working custom controls. |
| **Phase 1** (*Done*) | Data Extraction, Cleanup & Local Assets | Extract 6 wiki HTML maps to `src/data/` & local PNGs/icons in `public/assets/`; fix typos/duplicates; add 70th base diary, Vladivostok diaries, Taiga upgrades, Yamantau pins, and 68 achievements; create `docs/phases/` \+ `docs/HANDOFF.md`. | All maps & icons load 100% locally with zero external URLs; validator script and `tsc --noEmit` pass with 0 errors. |
| **Phase 2** (*\+ Polish*) | State Store, Profiles, Settings, Drag-Drop & Launcher Shell | Implement `useProgressStore`, auto-save, Playthrough Profiles, `SettingsModal` \+ native Tauri `dialog`/`fs` Export destination (ask vs. remembered folder \+ path toast), fixed Import drag-and-drop (`dragDropEnabled: false` \+ active glow), calm `.dossier-panel` vs. interactive card styling, and updated sidebar nav (**Home** \+ expandable **Obtainables** subtabs). | Profiles persist across restarts; Settings folder picker \+ both Export modes work with path toasts; dragging a `.json` onto Import highlights and previews cleanly; static panels no longer highlight on hover. |
| **Phase 3** | Obtainables Tab (Overall \+ Collectibles & Gear/Mods Subtabs) | Align catalog metadata/notes with standalone Collectibles (132) & Gear/Mods (63) checklists while keeping map pin links; build Overall cascading filters (Collectibles vs. Gear & Mods), beautified **Collectibles** and **Gear & Mods** subtabs with 4-card breakdowns, chapter/type/gear filters, inline `+ Note` editing, and **"Locate on Map"** actions. | All filters, subtabs, and per-profile notes work cleanly; toggling an item in Overall or either subtab stays 100% synchronized. |
| **Phase 4** | Home Tab (Analytics Dashboard & Nixie Clock) | Build the **Home** analytics workspace with **Artyom's Nixie-watch digital clock** in the top-right header, retained color-coded **Category & Status Pills** serving as chart legends, and live progress bars, charts, and graphs across chapters, categories, Base vs. DLC, and achievements. | Live analytics and charts update immediately when items/achievements or playthrough profiles change; Nixie clock ticks cleanly and respects `prefers-reduced-motion`. |
| **Phase 5** | Standalone Interactive Map | Build `L.CRS.Simple` Leaflet canvas, `mapCoords.ts`, **Base Game \| DLC** pill divider, linear-chapter advisory banner, collapsible right POI/inspector drawer, bundled multi-item pin popups (`x/y` rollups), and **Locate on Map**`flyTo` \+ radar pulse animation. | Two-way sync between Obtainables and Map pins updates instantaneously; POI toggles never affect Tab 1 totals; all 6 maps align accurately. |
| **Phase 6** | Achievements Tracker | Build global account-wide 68-achievement tracker with Chapter/Location/DLC/New Game+/Hidden filter pills with live counts, Base/DLC Nixie progress bars, missable highlights, and `storefrontSync.ts` placeholder service. | Switching playthrough profiles preserves global achievement unlocks; all filter pill counts and meters update live. |
| **Phase 7** | Global Search Redesign, HCI/Offline Audit & Windows Packaging | Redesign top-bar Global Search around the completed 4-tab app shell; audit WCAG AA contrast, keyboard navigation, `rem` scaling, and `prefers-reduced-motion`; test 100% offline with Wi-Fi disabled; run `npm run tauri build`. | Search routes seamlessly across the full app; zero broken assets offline; native Windows `.exe` / `.msi` installer builds and installs cleanly. |

