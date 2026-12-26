import type { CategoryBreakdownEntry } from '../../store/progressStats';

interface CategoryBreakdownCardProps {
  categories: CategoryBreakdownEntry[];
  overallCompleted: number;
  overallTotal: number;
  overallPercent: number;
}

const RING_SIZE = 180;
const RING_CENTER = RING_SIZE / 2;
const RING_RADIUS = 68;
const RING_STROKE = 18;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function CategoryBreakdownCard({
  categories,
  overallCompleted,
  overallTotal,
  overallPercent,
}: CategoryBreakdownCardProps) {
  const isComplete = overallTotal > 0 && overallCompleted >= overallTotal;

  // Build proportional obtained-item arcs around the donut ring
  let cumulativeFraction = 0;
  const segments = categories
    .filter((entry) => entry.completed > 0 && overallTotal > 0)
    .map((entry) => {
      const fraction = entry.completed / overallTotal;
      const arcLength = fraction * RING_CIRCUMFERENCE;
      const dashOffset = -cumulativeFraction * RING_CIRCUMFERENCE;
      cumulativeFraction += fraction;
      return {
        category: entry.category,
        label: entry.label,
        color: entry.strokeColor,
        arcLength,
        dashOffset,
      };
    });

  return (
    <section
      className="dossier-panel flex h-full flex-col p-5"
      aria-labelledby="home-category-heading"
    >
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <div>
          <h2
            id="home-category-heading"
            className="text-sm font-semibold tracking-tight text-[var(--text-primary)]"
          >
            Category Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Distribution of obtained items across all 8 catalog types
          </p>
        </div>
        <span className="nixie-counter shrink-0 whitespace-nowrap text-xs text-[var(--text-secondary)]">
          {overallCompleted} / {overallTotal}
        </span>
      </div>

      {/* Multi-Segment SVG Donut Ring */}
      <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-4 py-4">
        <div className="relative h-[180px] w-[180px]">
          <svg
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Overall obtainables completion ring: ${overallPercent}% (${overallCompleted} of ${overallTotal} items obtained)`}
          >
            {/* Outer subtle groove & background track */}
            <circle
              cx={RING_CENTER}
              cy={RING_CENTER}
              r={RING_RADIUS}
              fill="none"
              stroke="#111318"
              strokeWidth={RING_STROKE + 4}
            />
            <circle
              cx={RING_CENTER}
              cy={RING_CENTER}
              r={RING_RADIUS}
              fill="none"
              stroke="#222631"
              strokeWidth={RING_STROKE}
            />

            {/* Proportional category arcs */}
            {segments.map((seg) => (
              <circle
                key={seg.category}
                cx={RING_CENTER}
                cy={RING_CENTER}
                r={RING_RADIUS}
                fill="none"
                stroke={seg.color}
                strokeWidth={RING_STROKE}
                strokeDasharray={`${seg.arcLength} ${RING_CIRCUMFERENCE}`}
                strokeDashoffset={seg.dashOffset}
                className="transition-[stroke-dasharray,stroke-dashoffset] duration-300 ease-out"
              >
                <title>
                  {seg.label}
                </title>
              </circle>
            ))}
          </svg>

          {/* Center Summary Readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className={`nixie-counter text-3xl font-bold leading-none ${
                isComplete ? 'text-[var(--pill-suit-text)]' : 'text-[var(--accent-nixie)]'
              }`}
            >
              {overallPercent}%
            </span>
            <span className="nixie-counter mt-1.5 text-xs text-[var(--text-secondary)]">
              {overallCompleted} / {overallTotal}
            </span>
            <span className="mt-0.5 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-[var(--text-muted)]">
              {isComplete ? 'Complete' : 'Obtained'}
            </span>
          </div>
        </div>
      </div>

      {/* Horizontal Category Progress Bars */}
      <ul className="mt-4 flex flex-1 flex-col justify-between gap-2.5">
        {categories.map((entry) => {
          const isCatComplete = entry.total > 0 && entry.completed >= entry.total;
          return (
            <li key={entry.category} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-sm border"
                    style={{
                      backgroundColor: entry.strokeColor,
                      borderColor: entry.borderToken,
                    }}
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium text-[var(--text-primary)]">
                    {entry.label}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="nixie-counter text-[var(--text-secondary)]">
                    {entry.completed} / {entry.total}
                  </span>
                  <span
                    className="nixie-counter w-9 text-right font-semibold"
                    style={{ color: isCatComplete ? 'var(--pill-suit-text)' : entry.textColor }}
                  >
                    {entry.percent}%
                  </span>
                </div>
              </div>

              <div
                className="h-1.5 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[#111318]"
                role="progressbar"
                aria-label={`${entry.label} progress`}
                aria-valuenow={entry.completed}
                aria-valuemin={0}
                aria-valuemax={entry.total}
              >
                <div
                  className="h-full rounded-full transition-[width] duration-300 ease-out"
                  style={{
                    width: `${entry.percent}%`,
                    backgroundColor: isCatComplete ? 'var(--accent-completed)' : entry.strokeColor,
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
