import { MapPin } from 'lucide-react';
import type { ChapterAnalyticsEntry } from '../../store/progressStats';

interface ChapterProgressChartProps {
  chapters: ChapterAnalyticsEntry[];
  onSelectChapter: (chapterId: string) => void;
  onOpenChapterMap: (mapId: string) => void;
}

const AXIS_TICKS = [0, 25, 50, 75, 100];

function ChapterRow({
  chapter,
  onSelectChapter,
  onOpenChapterMap,
}: {
  chapter: ChapterAnalyticsEntry;
  onSelectChapter: (chapterId: string) => void;
  onOpenChapterMap: (mapId: string) => void;
}) {
  const isComplete = chapter.total > 0 && chapter.completed >= chapter.total;
  const isDlc = chapter.segment === 'dlc';

  return (
    <div className="group flex items-center gap-2">
      <button
        type="button"
        onClick={() => onSelectChapter(chapter.id)}
        aria-label={`View ${chapter.name} obtainables: ${chapter.completed} of ${chapter.total} (${chapter.percent}%)`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-transparent px-2.5 py-2 text-left transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-nixie)]"
      >
        {/* Chapter Label */}
        <div className="flex w-36 shrink-0 items-center gap-1.5 sm:w-44">
          <span className="truncate text-xs font-medium text-[var(--text-primary)] group-hover:text-[var(--pill-diary-text)]">
            {chapter.name}
          </span>
          {isDlc && (
            <span className="shrink-0 rounded border border-[var(--pill-dlc-border)] bg-[var(--pill-dlc-bg)] px-1 py-0.5 font-mono text-[0.5625rem] font-semibold uppercase tracking-wide text-[var(--pill-dlc-text)]">
              DLC
            </span>
          )}
        </div>

        {/* Bar Plot Area with 0/25/50/75/100 Gridlines */}
        <div className="relative flex-1 py-0.5">
          <div className="pointer-events-none absolute inset-0 flex justify-between" aria-hidden="true">
            {AXIS_TICKS.map((tick) => (
              <span
                key={tick}
                className="h-full w-px bg-[var(--border-hairline)]/55"
              />
            ))}
          </div>
          <div className="relative h-2.5 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[#111318]">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ease-out ${
                isComplete ? 'nixie-progress-fill--complete' : 'nixie-progress-fill'
              }`}
              style={{
                width: `${chapter.percent}%`,
                boxShadow:
                  chapter.percent > 0
                    ? isComplete
                      ? '0 0 8px rgba(78, 159, 88, 0.35)'
                      : '0 0 8px rgba(229, 154, 60, 0.35)'
                    : 'none',
              }}
            />
          </div>
        </div>

        {/* Exact Ratio & Percentage */}
        <div className="flex w-24 shrink-0 items-center justify-end gap-2">
          <span className="nixie-counter text-[0.6875rem] text-[var(--text-secondary)]">
            {chapter.completed}/{chapter.total}
          </span>
          <span
            className={`nixie-counter w-8 text-right text-xs font-semibold ${
              isComplete ? 'text-[var(--pill-suit-text)]' : 'text-[var(--pill-diary-text)]'
            }`}
          >
            {chapter.percent}%
          </span>
        </div>
      </button>

      {/* Mapped Region Quick-Open Button */}
      <div className="flex w-8 shrink-0 items-center justify-center">
        {chapter.hasMap && chapter.mapId && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenChapterMap(chapter.mapId!);
            }}
            title={`Open ${chapter.name} Map`}
            aria-label={`Open ${chapter.name} interactive map`}
            className="launcher-control flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--pill-postcard-text)] hover:border-[var(--pill-postcard-border)] hover:bg-[var(--pill-postcard-bg)]"
          >
            <MapPin className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        )}
      </div>
    </div>
  );
}

export function ChapterProgressChart({
  chapters,
  onSelectChapter,
  onOpenChapterMap,
}: ChapterProgressChartProps) {
  const baseChapters = chapters.filter((c) => c.segment === 'base');
  const dlcChapters = chapters.filter((c) => c.segment === 'dlc');

  return (
    <section
      className="dossier-panel flex h-full flex-col p-5"
      aria-labelledby="home-chapter-heading"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="home-chapter-heading"
            className="text-sm font-semibold tracking-tight text-[var(--text-primary)]"
          >
            Chapter-by-Chapter Progress
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Click any chapter bar to filter Obtainables, or use the pin to jump to its map
          </p>
        </div>
        <span className="nixie-counter text-xs text-[var(--text-muted)]">
          {chapters.length} Active Chapters
        </span>
      </div>

      {/* Axis Header */}
      <div className="mb-1 flex items-center gap-2 px-2.5">
        <div className="w-36 shrink-0 font-mono text-[0.625rem] uppercase tracking-wider text-[var(--text-muted)] sm:w-44">
          Chapter
        </div>
        <div className="flex flex-1 justify-between font-mono text-[0.625rem] tabular-nums text-[var(--text-muted)]">
          {AXIS_TICKS.map((tick) => (
            <span key={tick}>{tick}%</span>
          ))}
        </div>
        <div className="w-24 shrink-0 text-right font-mono text-[0.625rem] uppercase tracking-wider text-[var(--text-muted)]">
          Ratio
        </div>
        <div className="w-8 shrink-0 text-center font-mono text-[0.625rem] uppercase tracking-wider text-[var(--text-muted)]">
          Map
        </div>
      </div>

      {/* Base Game Group */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-2">
        <div className="mb-1 flex items-center justify-between px-2.5 pt-1">
          <span className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)]">
            Base Game ({baseChapters.length})
          </span>
        </div>
        <div className="space-y-0.5">
          {baseChapters.map((chapter) => (
            <ChapterRow
              key={chapter.id}
              chapter={chapter}
              onSelectChapter={onSelectChapter}
              onOpenChapterMap={onOpenChapterMap}
            />
          ))}
        </div>
      </div>

      {/* DLC Expansions Group */}
      <div className="mt-3 rounded-xl border border-[var(--pill-dlc-border)]/45 bg-[var(--bg-sidebar)] p-2">
        <div className="mb-1 flex items-center justify-between px-2.5 pt-1">
          <span className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-[var(--pill-dlc-text)]">
            DLC Expansions ({dlcChapters.length})
          </span>
        </div>
        <div className="space-y-0.5">
          {dlcChapters.map((chapter) => (
            <ChapterRow
              key={chapter.id}
              chapter={chapter}
              onSelectChapter={onSelectChapter}
              onOpenChapterMap={onOpenChapterMap}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
