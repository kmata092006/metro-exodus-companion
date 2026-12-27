import { useEffect, useRef, useState } from 'react';
import { BarChart3, PieChart, Target } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { CategoryBreakdownEntry } from '../../store/progressStats';

interface CategoryBreakdownCardProps {
  categories: CategoryBreakdownEntry[];
  overallCompleted: number;
  overallTotal: number;
  overallPercent: number;
}

type ChartMode = 'pie' | 'bar' | 'radial';

const RING_SIZE = 180;
const RING_CENTER = RING_SIZE / 2;
const RING_RADIUS = 68;
const RING_STROKE = 18;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildPieSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
): string {
  const span = Math.min(359.99, endAngle - startAngle);
  if (span <= 0.01) return '';
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, startAngle + span);
  const largeArc = span > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

export function CategoryBreakdownCard({
  categories,
  overallCompleted,
  overallTotal,
  overallPercent,
}: CategoryBreakdownCardProps) {
  const reducedMotion = useReducedMotion();
  const chartBoxRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(0);
  const [chartMode, setChartMode] = useState<ChartMode>('pie');
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  useEffect(() => {
    const el = chartBoxRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      setChartWidth(width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isComplete = overallTotal > 0 && overallCompleted >= overallTotal;
  const isWidePie = chartMode === 'pie' && chartWidth >= 340;
  const activeEntry = hoveredCat
    ? categories.find((c) => c.category === hoveredCat) ?? null
    : null;

  // Build Donut & Filled Pie segment geometry
  let cumulativeFraction = 0;
  let cumulativeAngle = 0;
  const pieSegments = categories
    .filter((entry) => entry.completed > 0 && overallTotal > 0)
    .map((entry) => {
      const fraction = entry.completed / overallTotal;
      const arcLength = fraction * RING_CIRCUMFERENCE;
      const dashOffset = -cumulativeFraction * RING_CIRCUMFERENCE;
      const startAngle = cumulativeAngle;
      const endAngle = cumulativeAngle + fraction * 360;
      const midAngle = (startAngle + endAngle) / 2;
      const midRad = ((midAngle - 90) * Math.PI) / 180;
      const popX = Math.cos(midRad) * 6;
      const popY = Math.sin(midRad) * 6;

      cumulativeFraction += fraction;
      cumulativeAngle = endAngle;

      return {
        entry,
        arcLength,
        dashOffset,
        startAngle,
        endAngle,
        popX,
        popY,
        path: buildPieSlicePath(RING_CENTER, RING_CENTER, 76, startAngle, endAngle),
      };
    });

  return (
    <section
      className="dossier-panel flex h-full flex-col p-5"
      aria-labelledby="home-category-heading"
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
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

        <div className="flex shrink-0 items-center gap-2">
          {/* Diagram Mode Switcher */}
          <div
            role="radiogroup"
            aria-label="Category chart mode"
            className="flex items-center gap-0.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-0.5"
          >
            {(
              [
                { id: 'pie', label: 'Pie / Donut', icon: PieChart },
                { id: 'bar', label: 'Bar chart', icon: BarChart3 },
                { id: 'radial', label: 'Radial rings', icon: Target },
              ] as Array<{ id: ChartMode; label: string; icon: typeof PieChart }>
            ).map((mode) => {
              const Icon = mode.icon;
              const active = chartMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  title={mode.label}
                  aria-label={mode.label}
                  onClick={() => setChartMode(mode.id)}
                  className={`launcher-control flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border ${
                    active
                      ? 'border-[var(--pill-diary-border)] bg-[var(--bg-card-hover)] text-[var(--pill-diary-text)]'
                      : 'border-transparent text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <span className="nixie-counter shrink-0 whitespace-nowrap text-xs text-[var(--text-secondary)]">
            {overallCompleted} / {overallTotal}
          </span>
        </div>
      </div>

      {/* Responsive Chart Container */}
      <div
        ref={chartBoxRef}
        onMouseLeave={() => setHoveredCat(null)}
        className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-4 py-4"
      >
        {chartMode === 'pie' && (
          <div
            className={`flex w-full items-center justify-center gap-6 ${
              isWidePie ? 'flex-row' : 'flex-col'
            }`}
          >
            <div className="relative h-[180px] w-[180px] shrink-0">
              {isWidePie ? (
                /* WIDE LAYOUT: Whole filled Pie Chart (no center hole) */
                <svg
                  viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                  className="h-full w-full overflow-visible"
                  role="img"
                  aria-label={`Overall obtainables pie chart: ${overallPercent}% (${overallCompleted} of ${overallTotal} items obtained)`}
                >
                  <circle
                    cx={RING_CENTER}
                    cy={RING_CENTER}
                    r={76}
                    fill="#1a1e27"
                    stroke="#2a2f3a"
                    strokeWidth={1.5}
                  />
                  {pieSegments.map((seg) => {
                    const isHovered = hoveredCat === seg.entry.category;
                    const dimmed = hoveredCat !== null && !isHovered;
                    return (
                      <path
                        key={seg.entry.category}
                        d={seg.path}
                        fill={seg.entry.strokeColor}
                        stroke="#14161b"
                        strokeWidth={1.5}
                        onMouseEnter={() => setHoveredCat(seg.entry.category)}
                        className="chart-spring-item cursor-pointer"
                        style={{
                          opacity: dimmed ? 0.38 : 1,
                          transform:
                            isHovered && !reducedMotion
                              ? `translate(${seg.popX}px, ${seg.popY}px) scale(1.04)`
                              : 'translate(0px, 0px) scale(1)',
                          filter: isHovered
                            ? `drop-shadow(0 0 10px ${seg.entry.strokeColor})`
                            : 'none',
                        }}
                      />
                    );
                  })}
                </svg>
              ) : (
                /* COMPACT LAYOUT: Donut Ring with Centered Percentage & Count */
                <>
                  <svg
                    viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                    className="h-full w-full -rotate-90 overflow-visible"
                    role="img"
                    aria-label={`Overall obtainables completion ring: ${overallPercent}% (${overallCompleted} of ${overallTotal} items obtained)`}
                  >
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
                    {pieSegments.map((seg) => {
                      const isHovered = hoveredCat === seg.entry.category;
                      const dimmed = hoveredCat !== null && !isHovered;
                      return (
                        <circle
                          key={seg.entry.category}
                          cx={RING_CENTER}
                          cy={RING_CENTER}
                          r={RING_RADIUS}
                          fill="none"
                          stroke={seg.entry.strokeColor}
                          strokeWidth={isHovered ? RING_STROKE + 4 : RING_STROKE}
                          strokeDasharray={`${seg.arcLength} ${RING_CIRCUMFERENCE}`}
                          strokeDashoffset={seg.dashOffset}
                          onMouseEnter={() => setHoveredCat(seg.entry.category)}
                          className="chart-spring-item cursor-pointer"
                          style={{
                            opacity: dimmed ? 0.35 : 1,
                            filter: isHovered
                              ? `drop-shadow(0 0 9px ${seg.entry.strokeColor})`
                              : 'none',
                          }}
                        />
                      );
                    })}
                  </svg>

                  {/* Center Readout (Donut Mode) */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span
                      className="nixie-counter text-3xl font-bold leading-none transition-colors"
                      style={{
                        color: activeEntry
                          ? activeEntry.strokeColor
                          : isComplete
                            ? 'var(--pill-suit-text)'
                            : 'var(--accent-nixie)',
                      }}
                    >
                      {activeEntry ? `${activeEntry.percent}%` : `${overallPercent}%`}
                    </span>
                    <span className="nixie-counter mt-1.5 text-xs text-[var(--text-secondary)]">
                      {activeEntry
                        ? `${activeEntry.completed} / ${activeEntry.total}`
                        : `${overallCompleted} / ${overallTotal}`}
                    </span>
                    <span
                      className="mt-0.5 max-w-[92px] truncate font-mono text-[0.5625rem] font-semibold uppercase tracking-[0.1em]"
                      style={{
                        color: activeEntry ? activeEntry.textColor : 'var(--text-muted)',
                      }}
                    >
                      {activeEntry
                        ? activeEntry.label
                        : isComplete
                          ? 'Complete'
                          : 'Obtained'}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Wide Pie Side Display Readout */}
            {isWidePie && (
              <div className="flex min-w-0 flex-1 flex-col items-start justify-center text-left">
                <span className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  {activeEntry ? activeEntry.label : isComplete ? 'Dossier Complete' : 'Overall Obtained'}
                </span>
                <span
                  className="nixie-counter mt-1 text-4xl font-bold leading-none sm:text-5xl"
                  style={{
                    color: activeEntry
                      ? activeEntry.strokeColor
                      : isComplete
                        ? 'var(--pill-suit-text)'
                        : 'var(--accent-nixie)',
                  }}
                >
                  {activeEntry ? `${activeEntry.percent}%` : `${overallPercent}%`}
                </span>
                <span className="nixie-counter mt-2 text-lg font-semibold text-[var(--text-primary)]">
                  {activeEntry
                    ? `${activeEntry.completed} / ${activeEntry.total}`
                    : `${overallCompleted} / ${overallTotal}`}
                </span>
                <span className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {activeEntry
                    ? `${activeEntry.remaining} remaining in category`
                    : `${overallTotal - overallCompleted} items remaining`}
                </span>
              </div>
            )}
          </div>
        )}

        {chartMode === 'bar' && (
          <div className="w-full">
            <svg
              viewBox="0 0 320 156"
              className="h-[168px] w-full overflow-visible"
              role="img"
              aria-label="Category completion percentage bar chart"
            >
              {[0, 50, 100].map((tick) => {
                const y = 122 - (tick / 100) * 102;
                return (
                  <g key={tick}>
                    <line
                      x1="28"
                      y1={y}
                      x2="312"
                      y2={y}
                      stroke="#2a2f3a"
                      strokeWidth="1"
                      strokeDasharray={tick === 0 ? undefined : '3 3'}
                    />
                    <text
                      x="22"
                      y={y + 3}
                      textAnchor="end"
                      fill="#7c8596"
                      fontSize="8.5"
                      fontFamily="var(--font-mono)"
                    >
                      {tick}%
                    </text>
                  </g>
                );
              })}

              {categories.map((entry, idx) => {
                const barW = 24;
                const gap = 11;
                const x = 36 + idx * (barW + gap);
                const maxH = 102;
                const fillH = Math.max(entry.percent > 0 ? 4 : 0, (entry.percent / 100) * maxH);
                const y = 122 - fillH;
                const isHovered = hoveredCat === entry.category;
                const dimmed = hoveredCat !== null && !isHovered;
                const shortLabel = entry.label
                  .replace('Night Hunter Stashes', 'Stash')
                  .replace('Suit Upgrades', 'Suit')
                  .replace('Base Weapons', 'Guns')
                  .replace('Weapon Mods', 'Mods')
                  .replace('Crew Items', 'Crew')
                  .replace('Sheet Music', 'Music')
                  .replace('Postcards', 'Cards')
                  .replace('Diaries', 'Diary');

                return (
                  <g
                    key={entry.category}
                    onMouseEnter={() => setHoveredCat(entry.category)}
                    className="chart-spring-item cursor-pointer"
                    style={{
                      opacity: dimmed ? 0.35 : 1,
                      transform:
                        isHovered && !reducedMotion ? 'translateY(-4px) scale(1.06)' : 'none',
                      filter: isHovered ? `drop-shadow(0 0 8px ${entry.strokeColor})` : 'none',
                    }}
                  >
                    <rect
                      x={x}
                      y={20}
                      width={barW}
                      height={maxH}
                      rx={4}
                      fill="#1b1e25"
                      stroke="#2a2f3a"
                      strokeWidth={1}
                    />
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={fillH}
                      rx={4}
                      fill={entry.strokeColor}
                    />
                    <text
                      x={x + barW / 2}
                      y={138}
                      textAnchor="middle"
                      fill={isHovered ? entry.textColor : '#9ca3b2'}
                      fontSize="8.5"
                      fontFamily="var(--font-mono)"
                      fontWeight={isHovered ? 700 : 500}
                    >
                      {shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {chartMode === 'radial' && (
          <div className="relative h-[180px] w-[180px]">
            <svg
              viewBox="0 0 180 180"
              className="h-full w-full -rotate-90 overflow-visible"
              role="img"
              aria-label="Concentric radial progress rings for all 8 categories"
            >
              {categories.map((entry, idx) => {
                const r = 80 - idx * 8.5;
                const circ = 2 * Math.PI * r;
                const filled = (entry.percent / 100) * circ;
                const isHovered = hoveredCat === entry.category;
                const dimmed = hoveredCat !== null && !isHovered;

                return (
                  <g
                    key={entry.category}
                    onMouseEnter={() => setHoveredCat(entry.category)}
                    className="chart-spring-item cursor-pointer"
                    style={{
                      opacity: dimmed ? 0.3 : 1,
                      filter: isHovered ? `drop-shadow(0 0 7px ${entry.strokeColor})` : 'none',
                    }}
                  >
                    <circle
                      cx={90}
                      cy={90}
                      r={r}
                      fill="none"
                      stroke="#1d212b"
                      strokeWidth={isHovered ? 7.5 : 6}
                    />
                    {entry.completed > 0 && (
                      <circle
                        cx={90}
                        cy={90}
                        r={r}
                        fill="none"
                        stroke={entry.strokeColor}
                        strokeWidth={isHovered ? 7.5 : 6}
                        strokeLinecap="round"
                        strokeDasharray={`${filled} ${circ}`}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {/* Color-Matched Hover Callout Strip */}
        <div className="mt-3 flex min-h-[24px] w-full items-center justify-center border-t border-[var(--border-hairline)]/70 pt-2.5 text-xs">
          {activeEntry ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{
                  backgroundColor: activeEntry.strokeColor,
                  boxShadow: `0 0 8px ${activeEntry.strokeColor}`,
                }}
                aria-hidden="true"
              />
              <span
                className="font-semibold"
                style={{ color: activeEntry.textColor }}
              >
                {activeEntry.label}
              </span>
              <span className="nixie-counter text-[var(--text-secondary)]">
                {activeEntry.completed} / {activeEntry.total} ({activeEntry.percent}%)
              </span>
            </div>
          ) : (
            <span className="font-mono text-[0.6875rem] text-[var(--text-muted)]">
              Hover a segment to inspect category details
            </span>
          )}
        </div>
      </div>

      {/* Horizontal Category Progress Bars (Always Visible, Cross-Highlights Chart) */}
      <ul className="mt-4 flex flex-1 flex-col justify-between gap-2.5">
        {categories.map((entry) => {
          const isCatComplete = entry.total > 0 && entry.completed >= entry.total;
          const isHovered = hoveredCat === entry.category;
          return (
            <li
              key={entry.category}
              onMouseEnter={() => setHoveredCat(entry.category)}
              onMouseLeave={() => setHoveredCat(null)}
              className={`space-y-1 rounded-md px-1.5 py-0.5 transition-colors ${
                isHovered ? 'bg-[var(--bg-card-hover)]' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-sm border transition-transform"
                    style={{
                      backgroundColor: entry.strokeColor,
                      borderColor: entry.borderToken,
                      transform: isHovered && !reducedMotion ? 'scale(1.2)' : 'scale(1)',
                      boxShadow: isHovered ? `0 0 8px ${entry.strokeColor}` : 'none',
                    }}
                    aria-hidden="true"
                  />
                  <span
                    className="truncate font-medium transition-colors"
                    style={{
                      color: isHovered ? entry.textColor : 'var(--text-primary)',
                    }}
                  >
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
