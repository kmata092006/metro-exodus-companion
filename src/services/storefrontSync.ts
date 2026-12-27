export type StorefrontProvider = 'steam' | 'epic';

export type SyncStatus = 'not_configured' | 'idle' | 'syncing' | 'synced' | 'error';

export interface StorefrontSyncResult {
  provider: StorefrontProvider;
  status: SyncStatus;
  unlockedIds: string[];
  message: string;
  checkedAt: string;
}

export interface StorefrontConnectorInfo {
  provider: StorefrontProvider;
  label: string;
  status: SyncStatus;
  note: string;
}

export const STOREFRONT_CONNECTORS: StorefrontConnectorInfo[] = [
  {
    provider: 'steam',
    label: 'Steamworks',
    status: 'not_configured',
    note: 'Planned — manual tracking is active.',
  },
  {
    provider: 'epic',
    label: 'Epic Games Store',
    status: 'not_configured',
    note: 'Planned — manual tracking is active.',
  },
];

/**
 * Placeholder connector for future Steam / Epic Games Store achievement sync.
 * Offline-first manual tracking remains the active source of truth.
 */
export async function syncStorefrontAchievements(
  provider: StorefrontProvider,
): Promise<StorefrontSyncResult> {
  return {
    provider,
    status: 'not_configured',
    unlockedIds: [],
    message: `${provider === 'steam' ? 'Steam' : 'Epic Games Store'} sync is not configured yet. Use manual achievement toggles for now.`,
    checkedAt: new Date().toISOString(),
  };
}
