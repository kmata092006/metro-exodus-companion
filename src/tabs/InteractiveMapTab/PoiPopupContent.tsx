import type { MapPoi } from '../../types';
import { POI_CATEGORY_META } from './mapIcons';

interface PoiPopupContentProps {
  poi: MapPoi;
}

export function PoiPopupContent({ poi }: PoiPopupContentProps) {
  const meta = POI_CATEGORY_META[poi.category];

  return (
    <div className="w-[240px] max-w-[280px] p-3.5 text-[var(--text-primary)]">
      <div className="pr-5">
        <h3 className="text-sm font-semibold leading-snug text-[var(--text-primary)]">
          {poi.title}
        </h3>
        <div className="mt-1.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hover)] bg-[var(--bg-sidebar)] px-2 py-0.5 text-[0.6875rem] font-medium"
            style={{ color: meta.color }}
          >
            <img
              src={meta.iconPath}
              alt=""
              className="h-3.5 w-3.5 object-contain"
              draggable={false}
            />
            {meta.label}
          </span>
        </div>
      </div>

      {poi.description && (
        <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          {poi.description}
        </p>
      )}

      <div className="mt-2.5 border-t border-[var(--border-hairline)] pt-2 font-mono text-[0.625rem] text-[var(--text-muted)]">
        Reference POI · Not counted in completion
      </div>
    </div>
  );
}
