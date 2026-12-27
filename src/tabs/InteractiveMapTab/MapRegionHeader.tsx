import { ArrowRight, Info, Map as MapIcon } from 'lucide-react';
import { CHAPTERS, REGION_MAPS } from '../../data';
import { computeMapRegionStats } from '../../store/progressStats';

interface MapRegionHeaderProps {
  activeMapId: string;
  obtainedItems: Record<string, boolean>;
  onSelectMap: (mapId: string) => void;
  onOpenObtainables: () => void;
}

const LINEAR_CHAPTER_NAMES = [
  'Moscow',
  'Winter',
  'Spring',
  'Summer',
  'Autumn',
  'The Two Colonels',
];

export function MapRegionHeader({
  activeMapId,
  obtainedItems,
  onSelectMap,
  onOpenObtainables,
}: MapRegionHeaderProps) {
  const baseMaps = CHAPTERS.filter((c) => c.hasMap && c.segment === 'base' && c.mapId)
    .map((c) => REGION_MAPS[c.mapId!])
    .filter(Boolean);

  const dlcMaps = CHAPTERS.filter((c) => c.hasMap && c.segment === 'dlc' && c.mapId)
    .map((c) => REGION_MAPS[c.mapId!])
    .filter(Boolean);

  return (
    <header className="dossier-panel shrink-0 space-y-2.5 p-3.5 sm:px-4">
      {/* Region Selector Bar (Base Game | DLC Split) */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-1 flex items-center gap-1.5 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
          <MapIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Regions</span>
        </div>

        {/* Base Game Pills */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Base game maps">
          {baseMaps.map((map) => {
            const stat = computeMapRegionStats(map, obtainedItems);
            const isActive = map.id === activeMapId;
            const isComplete = stat.total > 0 && stat.completed >= stat.total;

            return (
              <button
                key={map.id}
                type="button"
                onClick={() => onSelectMap(map.id)}
                aria-pressed={isActive}
                className={`launcher-control inline-flex min-h-[34px] items-center gap-2 rounded-lg border px-2.5 text-xs font-medium ${
                  isActive
                    ? 'border-[var(--pill-diary-border)] bg-[var(--pill-diary-bg)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{map.name}</span>
                <span
                  className={`nixie-counter text-[0.6875rem] ${
                    isComplete
                      ? 'text-[var(--pill-suit-text)]'
                      : isActive
                        ? 'text-[var(--pill-diary-text)]'
                        : 'text-[var(--text-muted)]'
                  }`}
                >
                  {stat.completed}/{stat.total}
                </span>
              </button>
            );
          })}
        </div>

        {/* Crisp Base | DLC Divider */}
        <div className="mx-1 hidden h-6 items-center gap-1.5 md:flex" aria-hidden="true">
          <span className="h-5 w-px bg-[var(--border-hover)]" />
          <span className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--pill-dlc-text)]">
            DLC
          </span>
        </div>

        {/* DLC Map Pills */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="DLC maps">
          {dlcMaps.map((map) => {
            const stat = computeMapRegionStats(map, obtainedItems);
            const isActive = map.id === activeMapId;
            const isComplete = stat.total > 0 && stat.completed >= stat.total;

            return (
              <button
                key={map.id}
                type="button"
                onClick={() => onSelectMap(map.id)}
                aria-pressed={isActive}
                className={`launcher-control inline-flex min-h-[34px] items-center gap-2 rounded-lg border px-2.5 text-xs font-medium ${
                  isActive
                    ? 'border-[var(--pill-dlc-border)] bg-[var(--pill-dlc-bg)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] hover:border-[var(--pill-dlc-border)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{map.name}</span>
                <span
                  className={`nixie-counter text-[0.6875rem] ${
                    isComplete
                      ? 'text-[var(--pill-suit-text)]'
                      : isActive
                        ? 'text-[var(--pill-dlc-text)]'
                        : 'text-[var(--text-muted)]'
                  }`}
                >
                  {stat.completed}/{stat.total}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Linear Chapters Advisory Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3 py-1.5 text-xs text-[var(--text-secondary)]">
        <div className="flex min-w-0 items-center gap-2">
          <Info className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
          <p className="truncate">
            <span className="font-medium text-[var(--text-primary)]">Linear chapters</span>{' '}
            ({LINEAR_CHAPTER_NAMES.join(', ')}) have no map and are tracked in Obtainables.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenObtainables}
          className="launcher-control inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-hover)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-[0.6875rem] font-medium text-[var(--pill-diary-text)] hover:border-[var(--accent-nixie)]"
        >
          <span>Open Obtainables</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>

      {/* Yamantau Exterior Topo Advisory Note */}
      {activeMapId === 'yamantau' && (
        <p className="flex items-center gap-2 rounded-lg border border-[var(--pill-diary-border)]/50 bg-[var(--pill-diary-bg)]/55 px-3 py-1.5 text-xs text-[var(--pill-diary-text)]">
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Yamantau uses an exterior Soviet topo map — bunker collectibles are grouped sequentially by progression (estimated positions).
          </span>
        </p>
      )}
    </header>
  );
}
