<div align="center">

<img src="src-tauri/icons/128x128.png" alt="Aurora Field Dossier Logo" width="112" height="112" />

# AURORA FIELD DOSSIER

**A 100% offline, native Windows companion & completion tracker for *Metro Exodus* (Base Game + *The Two Colonels* + *Sam's Story*).**

<p>
  <a href="https://github.com/kmata092006/metro-exodus-companion/releases/latest">
    <img src="https://img.shields.io/github/v/release/kmata092006/metro-exodus-companion?style=for-the-badge&logo=github&logoColor=white&color=d97706" alt="Latest Release" />
  </a>
  <img src="https://img.shields.io/badge/Platform-Windows%20x64-0ea5e9?style=for-the-badge&logo=windows&logoColor=white" alt="Windows x64" />
  <img src="https://img.shields.io/badge/Built%20With-Tauri%20v2%20%2B%20React-24c8db?style=for-the-badge&logo=tauri&logoColor=white" alt="Tauri v2 + React" />
  <img src="https://img.shields.io/badge/Network-100%25%20Offline-22c55e?style=for-the-badge&logo=shield&logoColor=white" alt="100% Offline" />
</p>

<p>
  <a href="#-download--installation"><strong>Download Installer</strong></a> ·
  <a href="#-key-features"><strong>Features</strong></a> ·
  <a href="#-keyboard-shortcuts"><strong>Shortcuts</strong></a> ·
  <a href="#-tech-stack--architecture"><strong>Architecture</strong></a> ·
  <a href="#-building-from-source"><strong>Build from Source</strong></a>
</p>

</div>

---

## Overview

**Aurora Field Dossier** is a purpose-built desktop field manual designed to run smoothly alongside *Metro Exodus* without browser tabs, ads, or internet dependencies. Inspired by Artyom's wrist-mounted Nixie watch and Spartan field gear, it pairs a crisp dark tactical interface with fast, local JSON persistence and interactive offline maps.

> [!TIP]
> **Zero External Dependencies:** Every font, icon, Leaflet map layer, and catalog file is bundled directly inside the application. It works completely offline from the moment you install it.

---

## ✨ Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🧭 Command Center (Home)</h3>
      <ul>
        <li><strong>Nixie Watch Header:</strong> Live 12h/24h Nixie-tube clock with a proximity-reactive blue stealth LED.</li>
        <li><strong>Interactive Category Breakdown:</strong> Switch seamlessly between <em>Pie / Donut</em>, <em>Bar</em>, and <em>Line / Area</em> SVG charts.</li>
        <li><strong>Readiness Insights:</strong> Tracks remaining Base Game items, DLC items, personal Field Notes, and a dedicated <strong>Missable Items Tracker</strong>.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🎒 195 Obtainables & 68 Achievements</h3>
      <ul>
        <li><strong>Complete Catalog:</strong> 132 Collectibles (Diaries, Postcards, Sheet Music, Stashes) and 63 Gear & Weapon Mods across all 14 chapters.</li>
        <li><strong>Scoped Search Bars:</strong> Dedicated search filters for All Obtainables, Collectibles, and Gear & Mods, plus inline personal notes.</li>
        <li><strong>Spoiler-Safe Achievements:</strong> Tracks all 68 global achievements with optional hidden-achievement masking.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🗺️ Interactive Offline Maps</h3>
      <ul>
        <li><strong>6 Full Regions:</strong> 145 obtainable pins and 81 Reference POIs with two-way sync to your Obtainables checklist.</li>
        <li><strong>Click-to-Spread Spiderfy:</strong> Overlapping pins spread into a clean radial ring with connector legs—no tedious zooming required.</li>
        <li><strong>Readable Hover Tooltips:</strong> High-contrast dark glassmorphic labels show item category, title, and bundle progress on hover.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>👤 Profiles, Search & Native Polish</h3>
      <ul>
        <li><strong>Global Command Palette (<code>Ctrl+K</code>):</strong> Instant keyboard-first jump to any item, achievement, map region, POI, or modal.</li>
        <li><strong>3-State Profile Locks:</strong> <em>Unlocked</em>, <em>Protected</em> (blocks Reset/Delete), and <em>Locked</em> (blocks all profile edits while keeping gameplay tracking active), plus sorting & bulk delete.</li>
        <li><strong>3-Tier Motion & Flashlight:</strong> Choose <em>Full Effects</em>, <em>Minimal Effects</em>, or <em>No Effects (Instant)</em>, plus a continuous white cursor flashlight toggle.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 📥 Download & Installation

1. Visit the [**Latest Release**](https://github.com/kmata092006/metro-exodus-companion/releases/latest) page and download **`Aurora Field Dossier_1.0.1_x64-setup.exe`**.
2. Run the Windows NSIS Setup Wizard:
   - Choose **Current User** or **All Users**.
   - Click **Browse...** to install into any custom directory.
3. Launch **Aurora Field Dossier** from your Start Menu, Desktop shortcut, or install folder.

> [!NOTE]
> **Windows SmartScreen Notice:** Because this is an independent open-source project without a paid code-signing certificate, Windows Defender SmartScreen may display *"Windows protected your PC"* on first launch. Click **More info → Run anyway** to proceed with the installer.

<details>
<summary><strong>Installed Directory & Save Data Layout</strong></summary>

```text
<Your Chosen Install Directory>\
├── Aurora Field Dossier.exe   # Native Tauri v2 executable (embedded UI)
├── uninstall.exe              # Clean NSIS uninstaller
└── resources\                 # Companion offline files
    ├── data\                  # Reference JSON catalogs (chapters, items, achievements, maps)
    ├── docs\README.txt        # Quick offline reference guide
    └── guides\README.txt      # Reserved for future local screenshot guides
```

- **Active Save Data:** Stored safely in Windows AppData (`%APPDATA%`) so updating or reinstalling never overwrites your playthroughs.
- **Portable Backups:** Export and import full `.json` snapshots anytime from the **Backup** modal in the title bar.

</details>

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` | Open Global Command Palette |
| `↑` / `↓` | Navigate Command Palette results |
| `Enter` | Jump to selected item, map, achievement, or action |
| `Esc` | Close active modal or Command Palette |

---

## 🛠️ Tech Stack & Architecture

- **Desktop Shell:** [Tauri v2](https://v2.tauri.app/) (Rust backend + Windows WebView2)
- **Frontend:** React 19, TypeScript, Tailwind CSS, Lucide Icons
- **State & Persistence:** Zustand + local JSON save engine & portable backup validator
- **Mapping:** Leaflet (100% local static raster tiles & custom SVG/PNG markers)
- **Packaging:** Windows NSIS Installer (`x64`)

<details>
<summary><strong>Project Structure</strong></summary>

```text
metro-exodus-companion/
├── src/
│   ├── components/            # TitleBar, SidebarNav, CommandPalette, Modals, NixieProgressBar
│   ├── tabs/
│   │   ├── HomeTab/           # Dashboard, CategoryBreakdownCard, ReadinessInsightsCard
│   │   ├── ObtainablesTab/    # Overall, Collectibles, Gear & Mods, ScopedResetModal
│   │   ├── InteractiveMapTab/ # MapCanvas (spiderfy + tooltips), MapControlsDrawer
│   │   └── AchievementsTab/   # Global 68-achievement tracker
│   ├── store/                 # Zustand state & profile/preference mutations
│   ├── services/              # Save persistence & portable JSON backup service
│   └── styles/                # Theme tokens, 3-tier motion rules, flashlight effects
├── src-tauri/                 # Rust shell, tauri.conf.json, icons, bundled resources/
├── scripts/                   # Catalog & asset integrity validator (validate-data.mjs)
└── docs/                      # Architecture docs & versioned phase changelogs
```

</details>

---

## 🧑‍💻 Building from Source

**Prerequisites:** [Node.js](https://nodejs.org/) (v20+), [Rust & Cargo](https://rustup.rs/), and Windows WebView2 (pre-installed on Windows 11).

```powershell
# 1. Clone the repository
git clone https://github.com/kmata092006/metro-exodus-companion.git
cd metro-exodus-companion

# 2. Install frontend dependencies
npm install

# 3. Validate data catalogs & run in live development mode
node scripts/validate-data.mjs
npm run tauri dev

# 4. Build the production Windows NSIS installer
npm run tauri build
```

The compiled installer is output to:
`src-tauri\target\release\bundle\nsis\Aurora Field Dossier_1.0.1_x64-setup.exe`

---

## 🤖 Development & AI Transparency

**Aurora Field Dossier** is an **AI-built, human-directed** project. The source code, directory architecture, documentation, build configuration, and repository setup were all generated through an AI-assisted workflow—while the product vision, UX decisions, visual polish, bug hunting, and hands-on QA testing were human-driven all the way to the packaged `v1.0.0` Windows installer.

- **Product Vision, UX Iteration & QA:** Human-directed
- **Planning, Architecture & Documentation:** Gemini Pro
- **Implementation & Build Workflow:** Antigravity IDE
- **Models Used:** Orchestrator Gemini Neon High, Gemini Hydrogen Medium, and occasionally Claude Sonnet 5.5 Medium

---

<div align="center">
  <sub>Built for Spartans exploring the surface. <em>"If not us, then who?"</em></sub>
</div>
