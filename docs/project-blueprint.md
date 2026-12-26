# **`AURORA FIELD DOSSIER // PROJECT BLUEPRINT`**

**METRO EXODUS COMPANION APP**

**Classification:** Pre-Architecture Product Plan & Feature Specification  
**Coverage:** Base Game Campaign \+ Downloadable Content (*The Two Colonels* & *Sam's Story*)  
**Document Scope:** Project overview, planned features, content coverage, map data preparation, and core services. *(Note: System architecture, tech stack selection, data schemas, and UI wireframes are intentionally deferred to the next phase.)*

# **`[SEC-01] PROJECT VISION & MISSION BRIEF`**

The **Metro Exodus Companion App** is a unified, offline-first tracking companion built to streamline completionist playthroughs across the entire *Metro Exodus* campaign and both DLC expansions. Rather than juggling scattered wiki pages, incomplete interactive maps, and separate achievement checklists, players get one Metro-themed workspace where every obtainable item, map pin, and achievement lives in sync.

**Core Design Principles:**

* **Unified Tracking:** Obtainable checklists and interactive maps share a single source of truth so progress stays synchronized automatically.  
* **Offline-First Reliability:** All map backgrounds, custom icons, and tracking data are bundled locally—no broken external image links or internet dependency during gameplay.  
* **Clean Progress Separation:** Helpful world navigation markers (safehouses, craft benches, boats, camps) remain accessible on the map without inflating collectible completion totals.  
* **Future-Ready Foundation:** Built locally first for immediate usability, while structuring identifiers and content slots so screenshot guides and digital storefront syncing can be added cleanly in future updates.

# **`[SEC-02] CORE APPLICATION PILLARS (THREE-TAB STRUCTURE)`**

The application is organized into three primary tabs, each serving a distinct gameplay workflow while sharing underlying progress state where relevant.

## **TAB 1: OBTAINABLE ITEMS TRACKER**

A structured, filterable checklist covering every trackable collectible and equipment pickup across both open-ended regions and linear chapters.

* **Tracked Item Categories:**  
  * **Collectibles:** Diary Pages, Postcards, Sheet Music (*Sam's Story*), and unique chapter side items (such as the Teddy Bear, Guitar, and Fish Trinkets).  
  * **Weapon Upgrades & Attachments:** Scopes, barrels, stocks, magazines, and underbarrel/rail gadgets found across levels.  
  * **Suit, Armor & Gear Upgrades:** Helmet/gas mask upgrades, plate carriers, bracer/watch modules, and Night Vision Goggles (NVGs).  
* **Key Capabilities:**  
  * Filter items by **chapter/location**, **category**, and **completion state** (*All*, *Obtained*, or *Remaining*).  
  * Display live completion counters per chapter and across the full campaign/DLCs.  
  * **Two-Way Map Sync:** Checking or unchecking an item in Tab 1 immediately updates its corresponding pin on Tab 2 (and vice versa).  
  * **Full Linear Chapter Support:** Tracks chapters that have no in-game clipboard map (such as Moscow, the seasonal train interludes, and *The Two Colonels*) so no collectibles are left behind.  
* **Planned Future Feature — Screenshot Guides:** Dedicated visual reference slots inside item entries so players can view exact pickup screenshots without leaving the app.

## **TAB 2: STANDALONE INTERACTIVE MAP**

An interactive, zoomable and pannable tactical map viewer built for exploring all mapped *Metro Exodus* regions with locally hosted map artwork and custom icons.

* **Region Selector (Base Game \| DLC Split):**  
  * Pill-based map switcher displaying **Base Game Maps** (*The Volga*, *Yamantau*, *The Caspian*, *The Taiga*, *The Dead City*) separated by a clear visual divider from **DLC Maps** (*Vladivostok — Sam's Story*).  
* **Linear Chapters Advisory Note:**  
  * Displays a clear informational note within Tab 2 letting users know that linear chapters without an in-game clipboard map (*Introduction, Moscow, Winter, Spring, Summer, Autumn, Endings*, and *The Two Colonels*) are tracked exclusively in Tab 1\.  
* **Clickable Pins & Two-Way Sync:**  
  * Clicking any obtainable marker opens its detail popup with direct completion toggles synced in real time with Tab 1\.  
* **Bundled Multi-Item Map Pins:**  
  * In-game spots that contain multiple pickups in one location (for example, a single weapon pickup carrying 2–3 attachments) are represented as **one map pin linked to an array of Tab 1 items**.  
  * Opening a bundled pin shows individual checkboxes for each item alongside partial progress (e.g., `2/3 obtained`). The map pin transitions to its completed state automatically once every linked item is checked off.  
* **Toggleable Reference Layers (Map-Only POIs):**  
  * Non-obtainable points of interest from the maps—such as Safehouses, Rowboats, Motorboats, Craft Benches, Bandit Camps, Mutant Nests, Wolf Dens, and Bonfires—are included as toggleable reference layers on Tab 2\.  
  * These POIs are **strictly excluded from Tab 1** and never affect item completion percentages.  
* **Planned Future Feature — Map Popup Screenshot Guides:** Previewing location screenshots directly inside pin popups to confirm exact stash spots.

## **TAB 3: ACHIEVEMENTS TRACKER**

A dedicated milestone tracker covering all Base Game and DLC achievements (story progression, difficulty/mode completions, karma/ending conditions, combat feats, and collectible trophies).

* **Phase 1 — Local Manual Tracking:**  
  * Client-side manual checkboxes for marking achievements unlocked, saved locally on the user's device.  
  * Automatic progress calculations for overall completion, Base Game vs. DLC breakdowns, and remaining targets.  
* **Phase 2 — Planned Storefront Sync Service:**  
  * Every achievement will be defined with a stable identifier from launch so future storefront integrations (e.g., Steam and Epic Games Store) can import and synchronize unlocked achievements without rebuilding the tracker interface.

# **`[SEC-03] CONTENT COVERAGE & CHAPTER MATRIX`**

The app covers the full *Metro Exodus* campaign sequence and both official expansions, mapped directly against the [Metro Exodus Wiki](https://metrovideogame.fandom.com/wiki/Metro_Exodus) and [Category:Metro Exodus Levels](https://metrovideogame.fandom.com/wiki/Category:Metro_Exodus_Levels).

| `Segment` | `Chapter / Level` | `Tab 1 (Checklist)` | `Tab 2 (Interactive Map)` | `Coverage Notes` |
| :---- | :---- | :---- | :---- | :---- |
| **Base Game** | Introduction | Yes (if applicable) | No Map (Tab 2 Note) | Linear opening; tracked in Tab 1 only. |
| **Base Game** | Moscow | Yes | No Map (Tab 2 Note) | Linear tutorial/opening chapter; no clipboard map. |
| **Base Game** | Winter | Yes | No Map (Tab 2 Note) | Linear Aurora interlude; tracked in Tab 1 only. |
| **Base Game** | The Volga | Yes | Yes (2048 x 2048\) | First major sandbox region; full map \+ POIs. |
| **Base Game** | Spring | Yes | No Map (Tab 2 Note) | Linear Aurora interlude; tracked in Tab 1 only. |
| **Base Game** | Yamantau | Yes | Yes (2048 x 2048\) | Linear bunker with map; missing pins to be manually plotted using Yamantau Wiki Guide. |
| **Base Game** | The Caspian | Yes | Yes (2048 x 2048\) | Second major sandbox region; full map \+ POIs. |
| **Base Game** | Summer | Yes | No Map (Tab 2 Note) | Linear Aurora interlude; tracked in Tab 1 only. |
| **Base Game** | The Taiga | Yes | Yes (2048 x 2048\) | Semi-open valley; map needs weapon attachment review beyond NVGs. |
| **Base Game** | Autumn | Yes | No Map (Tab 2 Note) | Linear Aurora interlude; tracked in Tab 1 only. |
| **Base Game** | The Dead City | Yes | Yes (2048 x 2048\) | Final major region; map data requires duplicate postcard cleanup. |
| **Base Game** | Endings | Yes (Achievements) | No Map (Tab 2 Note) | Story resolution; tied to Tab 3 ending achievements. |
| **DLC** | The Two Colonels | Yes | No Map (Tab 2 Note) | Linear DLC chapter; tracked in Tab 1 & Tab 3 with Tab 2 notice. |
| **DLC** | Sam's Story (Vladivostok) | Yes | Yes (1024 x 1024\) | Semi-open DLC region; listed under DLC divider on Tab 2\. |

# **`[SEC-04] MAP DATA AUDIT & PREPARATION PLAN`**

Six interactive map datasets were extracted from Metro Wiki pages for local adaptation. Before implementation, the raw map data requires targeted cleanup, enrichment, and asset localization.

| `Map Region` | `Canvas Bounds` | `Extracted Pins` | `Categories` | `Required Data Work` |
| :---- | :---- | :---- | :---- | :---- |
| **The Volga** | 2048 x 2048 | 76 | 13 | Split/link bundled upgrade pins to Tab 1 item arrays; fix minor wiki typos (e.g., "Tsar Dish room Key"). |
| **Yamantau** | 2048 x 2048 | 1 | Basic pins only | Wiki map only plots Diary Page \#1. Manually plot all missing collectibles (6 diary entries, 2 postcards) and notable weapon pickups based on the [Yamantau level guide](https://metrovideogame.fandom.com/wiki/Yamantau_\(Metro_Exodus_Level\)), noting conditional spawns (e.g., Diary Page 2 appearing only after turning on control panel lights). |
| **The Caspian** | 2048 x 2048 | 51 | 11 | Normalize suit vs. weapon upgrade categories; link multi-attachment weapon pins to item arrays; clean wiki typos (e.g., "basterd", "shambles"). |
| **The Taiga** | 2048 x 2048 | 39 | 8 | Currently covers diaries, postcards, NVGs, and POIs; verify and supplement missing weapon attachment locations if desired. |
| **The Dead City** | 2048 x 2048 | 10 | 3 | Resolve duplicate "Postcard 21" entry and fix typos (e.g., "worn-out dairy"). |
| **Vladivostok (*Sam's Story*)** | 1024 x 1024 | 37 | 5 | Uses half-scale coordinates compared to base maps; clean bundled upgrade descriptions and verify sheet music / diary pins. |

**Key Data & Asset Preparation Decisions:**

* **Local Asset Bundling:** All 6 map background images and category marker icons will be downloaded and stored locally within the app so the map works 100% offline with zero reliance on external Fandom CDN links.  
* **Coordinate Normalization:** Raw wiki map coordinates use `[x, y]` from a bottom-left origin and will be standardized during extraction for clean flat-map rendering.  
* **Category Standardization:** Align inconsistent wiki category naming (for example, Volga combining upgrades vs. Caspian splitting suit and weapon upgrades) into one cohesive category taxonomy across all regions.

# **`[SEC-05] PLANNED SERVICES & CAPABILITIES`**

To support the three pillars without prematurely locking into a specific programming framework, the project plans the following logical services:

* **Shared Progress & Two-Way Sync Service:** Maintains a single synchronized completion record between Tab 1 (Obtainable Items) and Tab 2 (Interactive Map), including automatic completion rollups for bundled multi-item pins.  
* **Local Persistence Service:** Saves all player progress—obtained items, manual achievement unlocks, and preferred map POI filter toggles—locally so state persists across sessions without requiring an account or server.  
* **Local Media & Asset Service:** Serves bundled map overlays and custom marker icons offline, with structured support to later serve local screenshot guide images for individual items and pins.  
* **Reference Data & Content Catalog:** Structured static datasets derived from the [Metro Exodus Wiki](https://metrovideogame.fandom.com/wiki/Metro_Exodus), level collectible guides, and cleaned map coordinates, organized cleanly into Base Game and DLC modules.  
* **Future External Sync Service (Roadmap):** An optional connector service planned for a later milestone to fetch unlocked achievements from storefronts (Steam / Epic Games Store) and reconcile them with local progress in Tab 3\.

# **`[SEC-06] SCOPE BOUNDARIES & NEXT PHASE`**

**Completed in This Blueprint:**

* Defined the three-pillar app concept (Obtainables Tracker, Interactive Map, Achievements Tracker).  
* Locked in key map product decisions: map-only POI reference layers, bundled multi-item pins linked to Tab 1 item arrays, manual plotting plan for Yamantau, Tab 1–only tracking with advisory notes for linear chapters, Base Game \| DLC map selector divider, and locally bundled assets.  
* Audited all six extracted wiki map files and cataloged Base Game \+ DLC level coverage.

**Deferred to the Next Phase (Application Design & Architecture):**

* Selecting the target platform and technology stack (desktop/web framework, map rendering library setup, local storage format).  
* Designing the unified data schema (items, bundled map pins, POI layers, achievements, and save-state format).  
* Extracting and cleaning the raw JSON datasets from the wiki HTML files and plotting the missing Yamantau markers.  
* Designing the Metro-themed UI/UX layout, visual styling system, and development roadmap.