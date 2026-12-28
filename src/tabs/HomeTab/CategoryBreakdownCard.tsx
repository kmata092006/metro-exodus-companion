import { useEffect, useRef, useState } from 'react';
import { BarChart3, PieChart, TrendingUp } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { CategoryBreakdownEntry } from '../../store/progressStats';

interface CategoryBreakdownCardProps {
  categories: CategoryBreakdownEntry[];
  overallCompleted: number;
  overallTotal: number;
  overallPercent: number;
}

type ChartMode = 'pie' | 'bar' | 'line';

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
                { id: 'line', label: 'Line / Area chart', icon: TrendingUp },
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
                          strokeWidth={isHovered && !reducedMotion ? RING_STROKE + 4 : RING_STROKE}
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
                      stroke={isHovered ? entry.strokeColor : '#2a2f3a'}
                      strokeWidth={isHovered ? 1.5 : 1}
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

        {chartMode === 'line' && (
          <div className="w-full">
            {(() => {
              const leftX = 42;
              const rightX = 298;
              const topY = 20;
              const bottomY = 122;
              const plotH = bottomY - topY;
              const count = Math.max(1, categories.length - 1);

              const points = categories.map((entry, idx) => {
                const x = leftX + (idx / count) * (rightX - leftX);
                const y = bottomY - (entry.percent / 100) * plotH;
                const shortLabel = entry.label
                  .replace('Night Hunter Stashes', 'Stash')
                  .replace('Suit Upgrades', 'Suit')
                  .replace('Base Weapons', 'Guns')
                  .replace('Weapon Mods', 'Mods')
                  .replace('Crew Items', 'Crew')
                  .replace('Sheet Music', 'Music')
                  .replace('Postcards', 'Cards')
                  .replace('Diaries', 'Diary');
                return { entry, x, y, shortLabel };
              });

              const polylineStr = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
              const first = points[0];
              const last = points[points.length - 1];
              const areaPath =
                first && last
                  ? `M ${first.x.toFixed(1)} ${bottomY} L ${points
                      .map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                      .join(' L ')} L ${last.x.toFixed(1)} ${bottomY} Z`
                  : '';

              return (
                <svg
                  viewBox="0 0 320 156"
                  className="h-[168px] w-full overflow-visible"
                  role="img"
                  aria-label="Category completion percentage line and area chart"
                >
                  <defs>
                    <linearGradient id="aurora-cat-area-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#e59a3c" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#e59a3c" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {[0, 50, 100].map((tick) => {
                    const y = bottomY - (tick / 100) * plotH;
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

                  {areaPath && <path d={areaPath} fill="url(#aurora-cat-area-grad)" />}

                  {polylineStr && (
                    <polyline
                      fill="none"
                      stroke="#e59a3c"
                      strokeWidth="2"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={polylineStr}
                    />
                  )}

                  {points.map(({ entry, x, y, shortLabel }) => {
                    const isHovered = hoveredCat === entry.category;
                    const dimmed = hoveredCat !== null && !isHovered;
                    return (
                      <g
                        key={entry.category}
                        tabIndex={0}
                        onMouseEnter={() => setHoveredCat(entry.category)}
                        onFocus={() => setHoveredCat(entry.category)}
                        onBlur={() => setHoveredCat(null)}
                        className="cursor-pointer focus:outline-none"
                        style={{ opacity: dimmed ? 0.35 : 1 }}
                      >
                        <line
                          x1={x}
                          y1={topY}
                          x2={x}
                          y2={bottomY}
                          stroke={entry.strokeColor}
                          strokeWidth={1}
                          strokeDasharray="2 3"
                          opacity={isHovered ? 0.6 : 0}
                        />
                        <circle cx={x} cy={y} r={14} fill="transparent" />
                        <circle
                          cx={x}
                          cy={y}
                          r={4.5}
                          fill={entry.strokeColor}
                          stroke={isHovered ? '#f0f2f5' : '#0e0f12'}
                          strokeWidth={isHovered ? 2 : 1.5}
                          className="chart-spring-item"
                          style={{
                            transform: isHovered && !reducedMotion ? 'scale(1.45)' : 'none',
                            filter: isHovered ? `drop-shadow(0 0 8px ${entry.strokeColor})` : 'none',
                          }}
                        />
                        <text
                          x={x}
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
              );
            })()}
          </div>
        )}

        {/* Color-Matched Hover Callout Strip (fixed height to prevent layout shift) */}
        <div className="mt-2.5 flex h-10 w-full shrink-0 items-center justify-center overflow-hidden border-t border-[var(--border-hairline)]/70 px-2 pt-2 text-xs">
          {activeEntry ? (
            <div className="flex min-w-0 max-w-full items-center justify-center gap-2 whitespace-nowrap">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{
                  backgroundColor: activeEntry.strokeColor,
                  boxShadow: `0 0 8px ${activeEntry.strokeColor}`,
                }}
                aria-hidden="true"
              />
              <span
                className="truncate font-semibold"
                style={{ color: activeEntry.textColor }}
              >
                {activeEntry.label}
              </span>
              <span className="nixie-counter shrink-0 text-[var(--text-secondary)]">
                {activeEntry.completed} / {activeEntry.total} ({activeEntry.percent}%)
              </span>
            </div>
          ) : (
            <span className="truncate font-mono text-[0.6875rem] text-[var(--text-muted)]">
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
              className="space-y-1 px-1 py-0.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-sm border transition-shadow duration-150"
                    style={{
                      backgroundColor: entry.strokeColor,
                      borderColor: entry.borderToken,
                      boxShadow: isHovered ? `0 0 8px ${entry.strokeColor}` : 'none',
                    }}
                    aria-hidden="true"
                  />
                  <span
                    className="truncate font-medium transition-[color,text-shadow] duration-150"
                    style={{
                      color: isHovered ? entry.textColor : 'var(--text-primary)',
                      textShadow: isHovered ? `0 0 10px ${entry.strokeColor}` : 'none',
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
