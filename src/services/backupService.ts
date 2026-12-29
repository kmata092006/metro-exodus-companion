import { open, save as saveDialog } from '@tauri-apps/plugin-dialog';
import { writeTextFile } from '@tauri-apps/plugin-fs';
import { REGION_MAPS } from '../data';
import type {
  AchievementLocationGroup,
  AchievementsSavedFilters,
  AppSettings,
  ClockFormat,
  ExportPrefs,
  FlashlightMode,
  ItemCategory,
  ObtainablesSavedFilters,
  ObtainedPinsMode,
  PlaythroughProfile,
  PoiCategory,
  ProfileLockState,
  ProfileSortOrder,
  ReduceMotionPref,
  UserProgressSave,
} from '../types';

export const CURRENT_SCHEMA_VERSION = 1;

export const DEFAULT_EXPORT_PREFS: ExportPrefs = {
  exportFolder: null,
  rememberExportFolder: false,
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  preserveOpenedTab: false,
  preserveFilters: true,
  clockFormat: '12h',
  reduceMotion: 'full',
  defaultMaskHidden: true,
  defaultObtainedPinsMode: 'dim',
  profileSortOrder: 'created',
  flashlightMode: 'all',
  flashlightIncludeModals: true,
};

export const ALL_ITEM_CATEGORIES: ItemCategory[] = [
  'diary',
  'postcard',
  'sheet_music',
  'night_hunter_stash',
  'side_item',
  'base_weapon',
  'weapon_upgrade',
  'suit_upgrade',
];

export const ALL_POI_CATEGORIES: PoiCategory[] = [
  'safehouse',
  'craft_bench',
  'rowboat',
  'motorboat',
  'bandit_camp',
  'mutant_nest',
  'wolf_den',
  'bonfire',
];

const VALID_ITEM_CATEGORY_SET = new Set<string>(ALL_ITEM_CATEGORIES);
const VALID_POI_CATEGORY_SET = new Set<string>(ALL_POI_CATEGORIES);

export interface BackupSummary {
  profileCount: number;
  activeProfileName: string;
  obtainedCount: number;
  achievementCount: number;
  updatedAt: string;
}

export type BackupValidationResult =
  | { ok: true; data: UserProgressSave; summary: BackupSummary }
  | { ok: false; error: string };

export type ExportBackupResult =
  | { status: 'saved'; path: string; mode: 'direct' | 'dialog' | 'browser' }
  | { status: 'cancelled' }
  | { status: 'error'; error: string };

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function joinPath(folder: string, filename: string): string {
  const normalizedFolder = folder.replace(/[\\/]+$/, '');
  const sep = normalizedFolder.includes('\\') ? '\\' : '/';
  return `${normalizedFolder}${sep}${filename}`;
}

export function getDefaultBackupFilename(): string {
  const dateStamp = new Date().toISOString().slice(0, 10);
  return `metro-exodus-progress-${dateStamp}.json`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBooleanRecord(value: unknown): value is Record<string, boolean> {
  if (!isPlainObject(value)) return false;
  return Object.values(value).every((v) => typeof v === 'boolean');
}

function isStringRecord(value: unknown): value is Record<string, string> {
  if (!isPlainObject(value)) return false;
  return Object.values(value).every((v) => typeof v === 'string');
}

function isNumberRecord(value: unknown): value is Record<string, number> {
  if (!isPlainObject(value)) return false;
  return Object.values(value).every(
    (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0,
  );
}

function countTrue(record: Record<string, boolean>): number {
  let count = 0;
  for (const val of Object.values(record)) {
    if (val) count++;
  }
  return count;
}

export function exportProgressToJson(save: UserProgressSave): string {
  const payload: UserProgressSave = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    activeProfileId: save.activeProfileId,
    profiles: save.profiles,
    unlockedAchievements: save.unlockedAchievements,
    achievementProgress: save.achievementProgress ?? {},
    achievementNotes: save.achievementNotes ?? {},
    exportPrefs: save.exportPrefs ?? { ...DEFAULT_EXPORT_PREFS },
    appSettings: save.appSettings ?? { ...DEFAULT_APP_SETTINGS },
    ...(save.obtainablesFilters ? { obtainablesFilters: save.obtainablesFilters } : {}),
    ...(save.achievementsFilters ? { achievementsFilters: save.achievementsFilters } : {}),
    mapPrefs: save.mapPrefs,
  };
  return JSON.stringify(payload, null, 2);
}

function downloadJsonInBrowser(json: string, filename: string): void {
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function pickExportFolder(defaultPath?: string | null): Promise<string | null> {
  if (!isTauriRuntime()) {
    return null;
  }
  const selected = await open({
    directory: true,
    multiple: false,
    defaultPath: defaultPath ?? undefined,
    title: 'Choose Backup Export Folder',
  });
  return typeof selected === 'string' && selected.trim() ? selected : null;
}

export async function exportProgressBackup(save: UserProgressSave): Promise<ExportBackupResult> {
  const filename = getDefaultBackupFilename();
  const json = exportProgressToJson(save);

  if (!isTauriRuntime()) {
    try {
      downloadJsonInBrowser(json, filename);
      return { status: 'saved', path: filename, mode: 'browser' };
    } catch (err) {
      return {
        status: 'error',
        error: err instanceof Error ? err.message : 'Could not download backup file.',
      };
    }
  }

  try {
    const prefs = save.exportPrefs ?? DEFAULT_EXPORT_PREFS;
    if (prefs.rememberExportFolder && prefs.exportFolder) {
      const targetPath = joinPath(prefs.exportFolder, filename);
      await writeTextFile(targetPath, json);
      return { status: 'saved', path: targetPath, mode: 'direct' };
    }

    const defaultPath = prefs.exportFolder ? joinPath(prefs.exportFolder, filename) : filename;
    const chosenPath = await saveDialog({
      title: 'Export Metro Exodus Progress',
      defaultPath,
      filters: [{ name: 'JSON Backup', extensions: ['json'] }],
    });

    if (!chosenPath) {
      return { status: 'cancelled' };
    }

    await writeTextFile(chosenPath, json);
    return { status: 'saved', path: chosenPath, mode: 'dialog' };
  } catch (err) {
    return {
      status: 'error',
      error: err instanceof Error ? err.message : 'Failed to write backup file to disk.',
    };
  }
}

export function readBackupFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected file as text.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read the selected backup file.'));
    reader.readAsText(file, 'utf-8');
  });
}

export function validateProgressBackup(rawText: string): BackupValidationResult {
  if (!rawText || !rawText.trim()) {
    return { ok: false, error: 'The selected file is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please choose a valid .json backup file.' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Backup file root must be a JSON object.' };
  }

  const schemaVersion = parsed.schemaVersion;
  if (typeof schemaVersion !== 'number' || !Number.isInteger(schemaVersion) || schemaVersion < 1) {
    return {
      ok: false,
      error: 'Missing or invalid "schemaVersion". This does not look like an Aurora Field Dossier backup.',
    };
  }
  if (schemaVersion > CURRENT_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Backup schemaVersion (${schemaVersion}) is newer than this app supports (v${CURRENT_SCHEMA_VERSION}).`,
    };
  }

  if (typeof parsed.updatedAt !== 'string' || !parsed.updatedAt.trim()) {
    return { ok: false, error: 'Missing or invalid "updatedAt" timestamp.' };
  }

  if (!isPlainObject(parsed.profiles)) {
    return { ok: false, error: 'Missing or invalid "profiles" object.' };
  }

  const profileKeys = Object.keys(parsed.profiles);
  if (profileKeys.length === 0) {
    return { ok: false, error: 'Backup must contain at least one playthrough profile.' };
  }

  const validatedProfiles: Record<string, PlaythroughProfile> = {};
  for (const key of profileKeys) {
    const rawProfile = parsed.profiles[key];
    if (!isPlainObject(rawProfile)) {
      return { ok: false, error: `Profile "${key}" is not a valid object.` };
    }
    if (typeof rawProfile.id !== 'string' || !rawProfile.id.trim()) {
      return { ok: false, error: `Profile "${key}" is missing a valid "id".` };
    }
    if (typeof rawProfile.name !== 'string' || !rawProfile.name.trim()) {
      return { ok: false, error: `Profile "${key}" is missing a valid "name".` };
    }
    if (typeof rawProfile.createdAt !== 'string' || !rawProfile.createdAt.trim()) {
      return { ok: false, error: `Profile "${rawProfile.name}" is missing a valid "createdAt" timestamp.` };
    }
    if (rawProfile.updatedAt !== undefined && typeof rawProfile.updatedAt !== 'string') {
      return { ok: false, error: `Profile "${rawProfile.name}" has an invalid "updatedAt" timestamp.` };
    }
    if (rawProfile.difficulty !== undefined && typeof rawProfile.difficulty !== 'string') {
      return { ok: false, error: `Profile "${rawProfile.name}" has an invalid "difficulty" value.` };
    }
    if (rawProfile.isNewGamePlus !== undefined && typeof rawProfile.isNewGamePlus !== 'boolean') {
      return { ok: false, error: `Profile "${rawProfile.name}" has an invalid "isNewGamePlus" flag.` };
    }
    const VALID_LOCK_STATES = new Set<string>(['unlocked', 'protected', 'locked']);
    let validatedLockState: ProfileLockState = 'unlocked';
    if (rawProfile.lockState !== undefined) {
      if (typeof rawProfile.lockState !== 'string' || !VALID_LOCK_STATES.has(rawProfile.lockState)) {
        return {
          ok: false,
          error: `Profile "${rawProfile.name}" has an invalid "lockState" (expected unlocked, protected, or locked).`,
        };
      }
      validatedLockState = rawProfile.lockState as ProfileLockState;
    }
    if (!isBooleanRecord(rawProfile.obtainedItems)) {
      return {
        ok: false,
        error: `Profile "${rawProfile.name}" has an invalid "obtainedItems" map (expected boolean values).`,
      };
    }
    if (rawProfile.itemNotes !== undefined && !isStringRecord(rawProfile.itemNotes)) {
      return {
        ok: false,
        error: `Profile "${rawProfile.name}" has an invalid "itemNotes" map (expected string values).`,
      };
    }

    validatedProfiles[key] = {
      id: rawProfile.id,
      name: rawProfile.name.trim(),
      difficulty: rawProfile.difficulty,
      isNewGamePlus: rawProfile.isNewGamePlus,
      lockState: validatedLockState,
      createdAt: rawProfile.createdAt,
      updatedAt:
        typeof rawProfile.updatedAt === 'string' && rawProfile.updatedAt.trim()
          ? rawProfile.updatedAt
          : rawProfile.createdAt,
      obtainedItems: { ...rawProfile.obtainedItems },
      itemNotes: rawProfile.itemNotes ? { ...rawProfile.itemNotes } : {},
    };
  }

  // Allow empty profiles object (triggers fresh onboarding modal)
  if (profileKeys.length > 0) {
    if (typeof parsed.activeProfileId !== 'string' || !(parsed.activeProfileId in validatedProfiles)) {
      return {
        ok: false,
        error: 'The "activeProfileId" does not match any profile in the backup.',
      };
    }
  }

  if (!isBooleanRecord(parsed.unlockedAchievements)) {
    return {
      ok: false,
      error: 'Missing or invalid "unlockedAchievements" map (expected boolean values).',
    };
  }

  let validatedAchievementProgress: Record<string, number> = {};
  if (parsed.achievementProgress !== undefined) {
    if (!isNumberRecord(parsed.achievementProgress)) {
      return {
        ok: false,
        error: 'Invalid "achievementProgress" map (expected non-negative numbers).',
      };
    }
    validatedAchievementProgress = { ...parsed.achievementProgress };
  }

  let validatedAchievementNotes: Record<string, string> = {};
  if (parsed.achievementNotes !== undefined) {
    if (!isStringRecord(parsed.achievementNotes)) {
      return {
        ok: false,
        error: 'Invalid "achievementNotes" map (expected string values).',
      };
    }
    validatedAchievementNotes = { ...parsed.achievementNotes };
  }

  // exportPrefs is optional for backwards compatibility with pre-settings backups
  let validatedExportPrefs: ExportPrefs = { ...DEFAULT_EXPORT_PREFS };
  if (parsed.exportPrefs !== undefined) {
    if (!isPlainObject(parsed.exportPrefs)) {
      return { ok: false, error: 'Invalid "exportPrefs" object.' };
    }
    const ep = parsed.exportPrefs;
    if (ep.exportFolder !== null && typeof ep.exportFolder !== 'string') {
      return { ok: false, error: 'Invalid "exportPrefs.exportFolder" (expected string or null).' };
    }
    if (typeof ep.rememberExportFolder !== 'boolean') {
      return { ok: false, error: 'Invalid "exportPrefs.rememberExportFolder" (expected boolean).' };
    }
    validatedExportPrefs = {
      exportFolder: ep.exportFolder,
      rememberExportFolder: ep.rememberExportFolder,
    };
  }

  // appSettings is optional for backwards compatibility with pre-Phase-7 backups
  const validatedAppSettings: AppSettings = { ...DEFAULT_APP_SETTINGS };
  if (parsed.appSettings !== undefined) {
    if (!isPlainObject(parsed.appSettings)) {
      return { ok: false, error: 'Invalid "appSettings" object.' };
    }
    const as = parsed.appSettings;
    if (as.preserveOpenedTab !== undefined && typeof as.preserveOpenedTab !== 'boolean') {
      return { ok: false, error: 'Invalid "appSettings.preserveOpenedTab".' };
    }
    if (as.preserveFilters !== undefined && typeof as.preserveFilters !== 'boolean') {
      return { ok: false, error: 'Invalid "appSettings.preserveFilters".' };
    }
    if (as.clockFormat !== undefined && as.clockFormat !== '24h' && as.clockFormat !== '12h') {
      return { ok: false, error: 'Invalid "appSettings.clockFormat".' };
    }
    if (
      as.reduceMotion !== undefined &&
      as.reduceMotion !== 'full' &&
      as.reduceMotion !== 'minimal' &&
      as.reduceMotion !== 'none' &&
      as.reduceMotion !== 'system' &&
      as.reduceMotion !== 'always'
    ) {
      return { ok: false, error: 'Invalid "appSettings.reduceMotion".' };
    }
    if (
      as.flashlightIncludeModals !== undefined &&
      typeof as.flashlightIncludeModals !== 'boolean'
    ) {
      return { ok: false, error: 'Invalid "appSettings.flashlightIncludeModals".' };
    }
    if (as.defaultMaskHidden !== undefined && typeof as.defaultMaskHidden !== 'boolean') {
      return { ok: false, error: 'Invalid "appSettings.defaultMaskHidden".' };
    }
    if (
      as.defaultObtainedPinsMode !== undefined &&
      as.defaultObtainedPinsMode !== 'show' &&
      as.defaultObtainedPinsMode !== 'dim' &&
      as.defaultObtainedPinsMode !== 'hide'
    ) {
      return { ok: false, error: 'Invalid "appSettings.defaultObtainedPinsMode".' };
    }
    if (
      as.profileSortOrder !== undefined &&
      as.profileSortOrder !== 'created' &&
      as.profileSortOrder !== 'updated' &&
      as.profileSortOrder !== 'alphabetical' &&
      as.profileSortOrder !== 'progress'
    ) {
      return { ok: false, error: 'Invalid "appSettings.profileSortOrder".' };
    }
    if (
      as.flashlightMode !== undefined &&
      as.flashlightMode !== 'home' &&
      as.flashlightMode !== 'all' &&
      as.flashlightMode !== 'off'
    ) {
      return { ok: false, error: 'Invalid "appSettings.flashlightMode".' };
    }
    if (as.preserveOpenedTab !== undefined) validatedAppSettings.preserveOpenedTab = as.preserveOpenedTab;
    if (as.preserveFilters !== undefined) validatedAppSettings.preserveFilters = as.preserveFilters;
    if (as.clockFormat !== undefined) validatedAppSettings.clockFormat = as.clockFormat as ClockFormat;
    if (as.reduceMotion !== undefined) {
      if (as.reduceMotion === 'system') validatedAppSettings.reduceMotion = 'full';
      else if (as.reduceMotion === 'always') validatedAppSettings.reduceMotion = 'none';
      else validatedAppSettings.reduceMotion = as.reduceMotion as ReduceMotionPref;
    }
    if (as.flashlightIncludeModals !== undefined) {
      validatedAppSettings.flashlightIncludeModals = as.flashlightIncludeModals;
    }
    if (as.defaultMaskHidden !== undefined) validatedAppSettings.defaultMaskHidden = as.defaultMaskHidden;
    if (as.defaultObtainedPinsMode !== undefined) {
      validatedAppSettings.defaultObtainedPinsMode = as.defaultObtainedPinsMode as ObtainedPinsMode;
    }
    if (as.profileSortOrder !== undefined) {
      validatedAppSettings.profileSortOrder = as.profileSortOrder as ProfileSortOrder;
    }
    if (as.flashlightMode !== undefined) {
      validatedAppSettings.flashlightMode = as.flashlightMode as FlashlightMode;
    }
    if (
      as.lastActiveTab === 'home' ||
      as.lastActiveTab === 'obtainables' ||
      as.lastActiveTab === 'map' ||
      as.lastActiveTab === 'achievements'
    ) {
      validatedAppSettings.lastActiveTab = as.lastActiveTab;
    }
    if (
      as.lastObtainablesSubtab === 'all' ||
      as.lastObtainablesSubtab === 'collectibles' ||
      as.lastObtainablesSubtab === 'gear-mods'
    ) {
      validatedAppSettings.lastObtainablesSubtab = as.lastObtainablesSubtab;
    }
  }

  if (!isPlainObject(parsed.mapPrefs)) {
    return { ok: false, error: 'Missing or invalid "mapPrefs" object.' };
  }

  const mp = parsed.mapPrefs;
  if (typeof mp.activeMapId !== 'string' || !(mp.activeMapId in REGION_MAPS)) {
    return {
      ok: false,
      error: `Invalid "mapPrefs.activeMapId" ("${String(mp.activeMapId)}"). Expected a known region map ID.`,
    };
  }
  if (typeof mp.hideCompletedPins !== 'boolean') {
    return { ok: false, error: 'Invalid "mapPrefs.hideCompletedPins" (expected boolean).' };
  }
  const VALID_OBTAINED_MODES = new Set<string>(['show', 'dim', 'hide']);
  let validatedObtainedPinsMode: ObtainedPinsMode | undefined;
  if (mp.obtainedPinsMode !== undefined) {
    if (typeof mp.obtainedPinsMode !== 'string' || !VALID_OBTAINED_MODES.has(mp.obtainedPinsMode)) {
      return {
        ok: false,
        error: 'Invalid "mapPrefs.obtainedPinsMode" (expected "show", "dim", or "hide").',
      };
    }
    validatedObtainedPinsMode = mp.obtainedPinsMode as ObtainedPinsMode;
  }
  let validatedShowPois: boolean | undefined;
  if (mp.showPois !== undefined) {
    if (typeof mp.showPois !== 'boolean') {
      return { ok: false, error: 'Invalid "mapPrefs.showPois" (expected boolean).' };
    }
    validatedShowPois = mp.showPois;
  }
  if (
    !Array.isArray(mp.visibleItemCategories) ||
    !mp.visibleItemCategories.every((c) => typeof c === 'string' && VALID_ITEM_CATEGORY_SET.has(c))
  ) {
    return { ok: false, error: 'Invalid "mapPrefs.visibleItemCategories" array.' };
  }
  if (
    !Array.isArray(mp.visiblePoiCategories) ||
    !mp.visiblePoiCategories.every((c) => typeof c === 'string' && VALID_POI_CATEGORY_SET.has(c))
  ) {
    return { ok: false, error: 'Invalid "mapPrefs.visiblePoiCategories" array.' };
  }

  const safeActiveProfileId =
    typeof parsed.activeProfileId === 'string' && parsed.activeProfileId in validatedProfiles
      ? parsed.activeProfileId
      : '';

  const VALID_ACH_LOCATIONS = new Set<string>([
    'all',
    'general',
    'moscow',
    'the-volga',
    'yamantau',
    'the-caspian',
    'aurora-summer',
    'the-taiga',
    'the-dead-city',
    'ng-plus',
    'the-two-colonels',
    'sams-story',
  ]);
  const VALID_ACH_STATUS = new Set<string>(['all', 'unlocked', 'locked']);
  let validatedAchievementsFilters: AchievementsSavedFilters | undefined;
  if (isPlainObject(parsed.achievementsFilters)) {
    const af = parsed.achievementsFilters;
    validatedAchievementsFilters = {
      statusFilter:
        typeof af.statusFilter === 'string' && VALID_ACH_STATUS.has(af.statusFilter)
          ? (af.statusFilter as AchievementsSavedFilters['statusFilter'])
          : 'all',
      locationFilter:
        typeof af.locationFilter === 'string' && VALID_ACH_LOCATIONS.has(af.locationFilter)
          ? (af.locationFilter as 'all' | AchievementLocationGroup)
          : 'all',
      hiddenOnly: typeof af.hiddenOnly === 'boolean' ? af.hiddenOnly : false,
      missableOnly: typeof af.missableOnly === 'boolean' ? af.missableOnly : false,
      searchQuery: typeof af.searchQuery === 'string' ? af.searchQuery : '',
    };
  }

  let validatedObtainablesFilters: ObtainablesSavedFilters | undefined;
  if (isPlainObject(parsed.obtainablesFilters)) {
    const of = parsed.obtainablesFilters;
    const rawAll = isPlainObject(of.all) ? of.all : {};
    const rawCol = isPlainObject(of.collectibles) ? of.collectibles : {};
    const rawGear = isPlainObject(of.gearMods) ? of.gearMods : {};
    const VALID_OBJ_STATUS = new Set<string>(['all', 'obtained', 'remaining']);
    const VALID_GROUP_FILTER = new Set<string>(['all', 'collectibles', 'gear-mods']);
    const VALID_GEAR_ALL = new Set<string>(['all', 'suit_upgrade', 'base_weapon', 'weapon_upgrade']);
    const VALID_GEAR_SUB = new Set<string>(['all', 'suit_all', 'weapon', 'mod']);
    validatedObtainablesFilters = {
      all: {
        groupFilter:
          typeof rawAll.groupFilter === 'string' && VALID_GROUP_FILTER.has(rawAll.groupFilter)
            ? (rawAll.groupFilter as ObtainablesSavedFilters['all']['groupFilter'])
            : 'all',
        collectibleTypeFilter:
          typeof rawAll.collectibleTypeFilter === 'string' &&
          (rawAll.collectibleTypeFilter === 'all' ||
            VALID_ITEM_CATEGORY_SET.has(rawAll.collectibleTypeFilter))
            ? (rawAll.collectibleTypeFilter as 'all' | ItemCategory)
            : 'all',
        gearTypeFilter:
          typeof rawAll.gearTypeFilter === 'string' && VALID_GEAR_ALL.has(rawAll.gearTypeFilter)
            ? (rawAll.gearTypeFilter as ObtainablesSavedFilters['all']['gearTypeFilter'])
            : 'all',
        weaponFilter: typeof rawAll.weaponFilter === 'string' ? rawAll.weaponFilter : 'all',
        chapterFilter: typeof rawAll.chapterFilter === 'string' ? rawAll.chapterFilter : 'all',
        statusFilter:
          typeof rawAll.statusFilter === 'string' && VALID_OBJ_STATUS.has(rawAll.statusFilter)
            ? (rawAll.statusFilter as ObtainablesSavedFilters['all']['statusFilter'])
            : 'all',
        searchQuery: typeof rawAll.searchQuery === 'string' ? rawAll.searchQuery : '',
      },
      collectibles: {
        statusFilter:
          typeof rawCol.statusFilter === 'string' && VALID_OBJ_STATUS.has(rawCol.statusFilter)
            ? (rawCol.statusFilter as ObtainablesSavedFilters['collectibles']['statusFilter'])
            : 'all',
        chapterFilter: typeof rawCol.chapterFilter === 'string' ? rawCol.chapterFilter : 'all',
        typeFilter:
          typeof rawCol.typeFilter === 'string' &&
          (rawCol.typeFilter === 'all' || VALID_ITEM_CATEGORY_SET.has(rawCol.typeFilter))
            ? (rawCol.typeFilter as 'all' | ItemCategory)
            : 'all',
        searchQuery: typeof rawCol.searchQuery === 'string' ? rawCol.searchQuery : '',
      },
      gearMods: {
        statusFilter:
          typeof rawGear.statusFilter === 'string' && VALID_OBJ_STATUS.has(rawGear.statusFilter)
            ? (rawGear.statusFilter as ObtainablesSavedFilters['gearMods']['statusFilter'])
            : 'all',
        typeFilter:
          typeof rawGear.typeFilter === 'string' && VALID_GEAR_SUB.has(rawGear.typeFilter)
            ? (rawGear.typeFilter as ObtainablesSavedFilters['gearMods']['typeFilter'])
            : 'all',
        chapterFilter: typeof rawGear.chapterFilter === 'string' ? rawGear.chapterFilter : 'all',
        searchQuery: typeof rawGear.searchQuery === 'string' ? rawGear.searchQuery : '',
      },
    };
  }

  const data: UserProgressSave = {
    schemaVersion,
    updatedAt: parsed.updatedAt,
    activeProfileId: safeActiveProfileId,
    profiles: validatedProfiles,
    unlockedAchievements: { ...parsed.unlockedAchievements },
    achievementProgress: validatedAchievementProgress,
    achievementNotes: validatedAchievementNotes,
    exportPrefs: validatedExportPrefs,
    appSettings: validatedAppSettings,
    ...(validatedObtainablesFilters ? { obtainablesFilters: validatedObtainablesFilters } : {}),
    ...(validatedAchievementsFilters ? { achievementsFilters: validatedAchievementsFilters } : {}),
    mapPrefs: {
      activeMapId: mp.activeMapId,
      hideCompletedPins: mp.hideCompletedPins,
      obtainedPinsMode: validatedObtainedPinsMode ?? (mp.hideCompletedPins ? 'hide' : 'dim'),
      showPois: validatedShowPois ?? true,
      visibleItemCategories: [...(mp.visibleItemCategories as ItemCategory[])],
      visiblePoiCategories: [...(mp.visiblePoiCategories as PoiCategory[])],
    },
  };

  const activeProfile = validatedProfiles[data.activeProfileId];

  return {
    ok: true,
    data,
    summary: {
      profileCount: profileKeys.length,
      activeProfileName: activeProfile?.name ?? 'No Profile',
      obtainedCount: activeProfile ? countTrue(activeProfile.obtainedItems) : 0,
      achievementCount: countTrue(data.unlockedAchievements),
      updatedAt: data.updatedAt,
    },
  };
}
