import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ClipboardCheck,
  CornerDownLeft,
  DatabaseBackup,
  EyeOff,
  Home,
  Map as MapIcon,
  MapPin,
  Search,
  Settings,
  Trophy,
  UserRound,
  Wrench,
  X,
} from 'lucide-react';
import { CategoryPill } from './CategoryPill';
import { ACHIEVEMENTS, CHAPTERS, ITEMS, REGION_MAPS } from '../data';
import { computeMapRegionStats } from '../store/progressStats';
import { useProgressStore } from '../store/useProgressStore';
import { POI_CATEGORY_META } from '../tabs/InteractiveMapTab/mapIcons';
import type { AchievementLocationGroup, PoiCategory } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenProfiles: () => void;
  onOpenBackup: () => void;
  onOpenSettings: () => void;
}

type ResultGroup = 'Actions' | 'Maps' | 'Obtainables' | 'Achievements' | 'Reference POIs';

interface PaletteEntry {
  id: string;
  group: ResultGroup;
  title: string;
  subtitle: string;
  icon: typeof Search;
  isDone?: boolean;
  badge?: string;
  itemCategory?: (typeof ITEMS)[number]['category'];
  isHiddenLocked?: boolean;
  isMissable?: boolean;
  mapJump?: { mapId: string; pinId: string };
  onSelect: () => void;
}

const LOCATION_LABELS: Record<AchievementLocationGroup, string> = {
  general: 'General / Any Chapter',
  moscow: 'Moscow',
  'the-volga': 'The Volga',
  yamantau: 'Yamantau',
  'the-caspian': 'The Caspian',
  'aurora-summer': 'Aurora / Summer',
  'the-taiga': 'The Taiga',
  'the-dead-city': 'The Dead City',
  'ng-plus': 'New Game+',
  'the-two-colonels': 'The Two Colonels',
  'sams-story': "Sam's Story",
};

const CHAPTER_NAME_BY_ID: Record<string, string> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, c.name]),
);

const CHAPTER_MAP_ID: Record<string, string | undefined> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, c.mapId]),
);

const MAX_OBTAINABLE_RESULTS = 18;
const MAX_ACHIEVEMENT_RESULTS = 12;
const MAX_POI_RESULTS = 10;

export function CommandPalette({
  open,
  onClose,
  onOpenProfiles,
  onOpenBackup,
  onOpenSettings,
}: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const activeItemRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profiles = useProgressStore((s) => s.profiles);
  const unlockedAchievements = useProgressStore((s) => s.unlockedAchievements);
  const defaultMaskHidden = useProgressStore((s) => s.appSettings.defaultMaskHidden);
  const setActiveTab = useProgressStore((s) => s.setActiveTab);
  const openObtainables = useProgressStore((s) => s.openObtainables);
  const openObtainablesWithSearch = useProgressStore((s) => s.openObtainablesWithSearch);
  const openAchievementsWithSearch = useProgressStore((s) => s.openAchievementsWithSearch);
  const jumpToRegionMap = useProgressStore((s) => s.jumpToRegionMap);
  const focusMapPin = useProgressStore((s) => s.focusMapPin);

  const activeProfile = profiles[activeProfileId];
  const obtainedItems = activeProfile?.obtainedItems ?? {};
  const itemNotes = activeProfile?.itemNotes ?? {};

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const list: PaletteEntry[] = [];

    // 1. Quick Actions
    const quickActions: PaletteEntry[] = [
      {
        id: 'act-home',
        group: 'Actions',
        title: 'Home — Analytics Dashboard',
        subtitle: "Command overview & Artyom's Nixie Watch",
        icon: Home,
        onSelect: () => setActiveTab('home'),
      },
      {
        id: 'act-obtainables',
        group: 'Actions',
        title: 'Obtainables — Master Tracker',
        subtitle: 'All 195 collectibles, suit upgrades, weapons & mods',
        icon: ClipboardCheck,
        onSelect: () => openObtainables('all'),
      },
      {
        id: 'act-collectibles',
        group: 'Actions',
        title: 'Collectibles Checklist',
        subtitle: '132 Diaries, Postcards, Sheet Music, Stashes & Crew Items',
        icon: BookOpen,
        onSelect: () => openObtainables('collectibles'),
      },
      {
        id: 'act-gear',
        group: 'Actions',
        title: 'Gear & Mods Checklist',
        subtitle: '63 Suit Upgrades, Base Weapons & Weapon Mods',
        icon: Wrench,
        onSelect: () => openObtainables('gear-mods'),
      },
      {
        id: 'act-map',
        group: 'Actions',
        title: 'Interactive Map',
        subtitle: '6 offline region maps with bundled pins & POIs',
        icon: MapIcon,
        onSelect: () => setActiveTab('map'),
      },
      {
        id: 'act-achievements',
        group: 'Actions',
        title: 'Achievements Tracker',
        subtitle: '68 global account-wide achievements',
        icon: Trophy,
        onSelect: () => setActiveTab('achievements'),
      },
      {
        id: 'act-profiles',
        group: 'Actions',
        title: 'Playthrough Profiles',
        subtitle: 'Switch, create, duplicate, lock or delete runs',
        icon: UserRound,
        onSelect: onOpenProfiles,
      },
      {
        id: 'act-backup',
        group: 'Actions',
        title: 'Portable Save Backups',
        subtitle: 'Export or import progress JSON',
        icon: DatabaseBackup,
        onSelect: onOpenBackup,
      },
      {
        id: 'act-settings',
        group: 'Actions',
        title: 'App Settings',
        subtitle: 'Startup, clock format, motion, defaults & reset',
        icon: Settings,
        onSelect: onOpenSettings,
      },
    ];

    for (const action of quickActions) {
      if (!q || `${action.title} ${action.subtitle}`.toLowerCase().includes(q)) {
        list.push(action);
      }
    }

    // 2. Interactive Maps (6 regions)
    for (const region of Object.values(REGION_MAPS)) {
      const stat = computeMapRegionStats(region, obtainedItems);
      const haystack = `${region.name} ${region.id} ${region.segment === 'dlc' ? 'dlc sam story' : 'base'} map`.toLowerCase();
      if (!q || haystack.includes(q)) {
        list.push({
          id: `map-${region.id}`,
          group: 'Maps',
          title: region.name,
          subtitle: `${region.segment === 'dlc' ? 'DLC Map' : 'Base Game Map'} · ${stat.completed}/${stat.total} mapped`,
          icon: MapIcon,
          badge: `${stat.completed}/${stat.total}`,
          isDone: stat.total > 0 && stat.completed >= stat.total,
          onSelect: () => jumpToRegionMap(region.id),
        });
      }
    }

    if (!q) {
      return list;
    }

    // 3. Obtainables (195 items)
    let matchedItems = 0;
    for (const item of ITEMS) {
      if (matchedItems >= MAX_OBTAINABLE_RESULTS) break;
      const chapterName = CHAPTER_NAME_BY_ID[item.chapterId] ?? item.chapterId;
      const note = (itemNotes[item.id] ?? '').trim();
      const haystack = `${item.name} ${chapterName} ${item.category} ${item.slot ?? ''} ${item.weapon ?? ''} ${item.tag ?? ''} ${item.description} ${note}`.toLowerCase();
      if (!haystack.includes(q)) continue;

      matchedItems++;
      const mapId = CHAPTER_MAP_ID[item.chapterId];
      const obtained = Boolean(obtainedItems[item.id]);
      const subtitleParts = [chapterName];
      if (item.weapon) subtitleParts.push(item.weapon);
      if (note) subtitleParts.push(`Note: ${note}`);

      list.push({
        id: `item-${item.id}`,
        group: 'Obtainables',
        title: item.name,
        subtitle: subtitleParts.join(' · '),
        icon: item.checklistGroup === 'gear-mods' ? Wrench : BookOpen,
        isDone: obtained,
        itemCategory: item.category,
        isMissable: item.tag === 'Missable' || Boolean(item.missableNote),
        mapJump: item.pinId && mapId ? { mapId, pinId: item.pinId } : undefined,
        onSelect: () => openObtainablesWithSearch(item.name, item.chapterId),
      });
    }

    // 4. Achievements (68 items — respects defaultMaskHidden for locked hidden spoilers)
    let matchedAch = 0;
    for (const a of ACHIEVEMENTS) {
      if (matchedAch >= MAX_ACHIEVEMENT_RESULTS) break;
      const unlocked = Boolean(unlockedAchievements[a.id]);
      const isHiddenLocked = Boolean(a.isHidden && defaultMaskHidden && !unlocked);
      const locLabel = LOCATION_LABELS[a.locationGroup ?? 'general'] ?? 'General';
      const searchableDesc = isHiddenLocked ? '' : a.description;
      const haystack = `${a.name} ${searchableDesc} ${locLabel} ${a.segment} ${a.isHidden ? 'hidden secret' : ''} ${a.isMissable ? 'missable' : ''}`.toLowerCase();
      if (!haystack.includes(q)) continue;

      matchedAch++;
      list.push({
        id: `ach-${a.id}`,
        group: 'Achievements',
        title: a.name,
        subtitle: isHiddenLocked
          ? `${locLabel} · Hidden achievement details masked`
          : `${locLabel} · ${a.description}`,
        icon: Trophy,
        isDone: unlocked,
        isHiddenLocked,
        isMissable: Boolean(a.isMissable),
        onSelect: () => openAchievementsWithSearch(a.name),
      });
    }

    // 5. Reference POIs (81 POIs)
    let matchedPois = 0;
    for (const region of Object.values(REGION_MAPS)) {
      for (const poi of region.pois) {
        if (matchedPois >= MAX_POI_RESULTS) break;
        const meta = POI_CATEGORY_META[poi.category as PoiCategory];
        const haystack = `${poi.title} ${meta.label} ${region.name} ${poi.description ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) continue;

        matchedPois++;
        list.push({
          id: `poi-${poi.id}`,
          group: 'Reference POIs',
          title: poi.title,
          subtitle: `${meta.label} · ${region.name}`,
          icon: MapPin,
          onSelect: () => jumpToRegionMap(region.id),
        });
      }
    }

    return list;
  }, [
    query,
    obtainedItems,
    itemNotes,
    unlockedAchievements,
    defaultMaskHidden,
    setActiveTab,
    openObtainables,
    openObtainablesWithSearch,
    openAchievementsWithSearch,
    jumpToRegionMap,
    onOpenProfiles,
    onOpenBackup,
    onOpenSettings,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    activeItemRef.current?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (entries.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % entries.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + entries.length) % entries.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = entries[activeIndex];
        if (selected) {
          onClose();
          selected.onSelect();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, entries, activeIndex, onClose]);

  if (!open) return null;

  // Group entries preserving order for clean section headers
  const grouped: Array<{ group: ResultGroup; items: Array<{ entry: PaletteEntry; flatIndex: number }> }> = [];
  entries.forEach((entry, flatIndex) => {
    const last = grouped[grouped.length - 1];
    if (last && last.group === entry.group) {
      last.items.push({ entry, flatIndex });
    } else {
      grouped.push({ group: entry.group, items: [{ entry, flatIndex }] });
    }
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette Search"
      onClick={onClose}
      className="launcher-modal-backdrop fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh] pb-8"
    >
      <div
        data-flashlight-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="launcher-modal-panel launcher-palette-panel flex max-h-[72vh] w-full max-w-2xl flex-col overflow-hidden"
      >
        {/* Search Input Header */}
        <div className="flex shrink-0 items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--accent-nixie)]" strokeWidth={2.25} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search obtainables, notes, achievements, maps, POIs, or actions…"
            aria-label="Global command search"
            className="min-w-0 flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="launcher-control flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <kbd className="hidden shrink-0 rounded border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-1.5 py-0.5 font-mono text-[0.625rem] text-[var(--text-muted)] sm:inline-block">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {grouped.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <p className="font-mono text-xs text-[var(--text-muted)]">
                No matches for &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="text-[0.6875rem] text-[var(--text-muted)]">
                Try searching by item name, chapter, weapon, note, achievement, or region.
              </p>
            </div>
          ) : (
            <div className="space-y-3 p-1">
              {grouped.map((section) => (
                <div key={section.group} className="space-y-1">
                  <p className="px-2.5 py-1 font-mono text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    {section.group}
                  </p>

                  {section.items.map(({ entry, flatIndex }) => {
                    const Icon = entry.icon;
                    const isSelected = flatIndex === activeIndex;

                    return (
                      <div
                        key={entry.id}
                        ref={isSelected ? activeItemRef : undefined}
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={() => {
                          onClose();
                          entry.onSelect();
                        }}
                        role="option"
                        aria-selected={isSelected}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-none ${
                          isSelected
                            ? 'border-[var(--pill-diary-border)] bg-[var(--bg-card-hover)]'
                            : 'border-transparent'
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                              entry.isDone
                                ? 'border-[var(--pill-suit-border)] bg-[var(--pill-suit-bg)] text-[var(--pill-suit-text)]'
                                : isSelected
                                  ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--accent-nixie)]'
                                  : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-muted)]'
                            }`}
                          >
                            {entry.isDone && entry.group !== 'Maps' ? (
                              <Check className="h-4 w-4" strokeWidth={2.75} />
                            ) : (
                              <Icon className="h-4 w-4" strokeWidth={2} />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`truncate text-xs font-semibold sm:text-[0.8125rem] ${
                                  entry.isDone && entry.group === 'Obtainables'
                                    ? 'text-[var(--text-muted)] line-through'
                                    : entry.isDone && entry.group === 'Achievements'
                                      ? 'text-[var(--pill-suit-text)]'
                                      : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {entry.title}
                              </span>
                              {entry.itemCategory && (
                                <CategoryPill
                                  variant={entry.itemCategory}
                                  showIcon={false}
                                  className="py-0 text-[0.625rem]"
                                />
                              )}
                              {entry.isHiddenLocked && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--pill-sheet-border)] bg-[var(--pill-sheet-bg)] px-1.5 py-0 font-mono text-[0.625rem] text-[var(--pill-sheet-text)]">
                                  <EyeOff className="h-2.5 w-2.5" aria-hidden="true" />
                                  Hidden
                                </span>
                              )}
                              {entry.isMissable && (
                                <CategoryPill
                                  variant="missable"
                                  showIcon={false}
                                  className="py-0 text-[0.625rem]"
                                />
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[0.6875rem] text-[var(--text-muted)]">
                              {entry.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {entry.badge && (
                            <span
                              className={`nixie-counter text-[0.6875rem] font-medium ${
                                entry.isDone
                                  ? 'text-[var(--pill-suit-text)]'
                                  : 'text-[var(--text-secondary)]'
                              }`}
                            >
                              {entry.badge}
                            </span>
                          )}

                          {entry.mapJump && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onClose();
                                focusMapPin(entry.mapJump!.mapId, entry.mapJump!.pinId);
                              }}
                              aria-label={`Locate ${entry.title} on map`}
                              className="launcher-control inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-[var(--pill-postcard-border)] bg-[var(--pill-postcard-bg)] px-2 font-mono text-[0.625rem] font-medium text-[var(--pill-postcard-text)] hover:brightness-110"
                            >
                              <MapPin className="h-3 w-3" strokeWidth={2.25} />
                              Map
                            </button>
                          )}

                          {isSelected && (
                            <CornerDownLeft
                              className="h-3.5 w-3.5 text-[var(--accent-nixie)]"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex shrink-0 items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-4 py-2 font-mono text-[0.625rem] text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span>100% Offline Search</span>
        </div>
      </div>
    </div>
  );
}
