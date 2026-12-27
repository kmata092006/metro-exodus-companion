import 'dseg/css/dseg.css';
import { useEffect, useState } from 'react';
import { useProgressStore } from '../store/useProgressStore';

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

const WEEKDAY_FORMAT = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  year: 'numeric',
});

function NixieDigitTube({ digit }: { digit: string }) {
  return (
    <span className="nixie-glass-tube relative inline-flex h-[3.1rem] w-[1.82rem] items-center justify-center sm:h-[3.35rem] sm:w-[1.98rem]">
      {/* Faint unlit 7-segment cathode ghost */}
      <span
        aria-hidden="true"
        className="nixie-tube-ghost pointer-events-none absolute text-[1.45rem] font-normal leading-none sm:text-[1.6rem]"
      >
        8
      </span>
      {/* Glowing amber filament digit */}
      <span className="nixie-tube-digit relative z-[1] text-[1.45rem] font-normal leading-none sm:text-[1.6rem]">
        {digit}
      </span>
    </span>
  );
}

function NixieColon() {
  return (
    <span
      className="nixie-tube-colon flex flex-col items-center justify-center gap-2 px-0.5"
      aria-hidden="true"
    >
      <span className="nixie-colon-dot h-1.5 w-1.5 rounded-full" />
      <span className="nixie-colon-dot h-1.5 w-1.5 rounded-full" />
    </span>
  );
}

export function NixieClock() {
  const clockFormat = useProgressStore((s) => s.appSettings.clockFormat);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const rawHours = now.getHours();
  const is12h = clockFormat === '12h';
  const displayHours = is12h ? rawHours % 12 || 12 : rawHours;
  const period = rawHours >= 12 ? 'PM' : 'AM';

  const hours = pad2(displayHours);
  const minutes = pad2(now.getMinutes());
  const seconds = pad2(now.getSeconds());
  const weekday = WEEKDAY_FORMAT.format(now).toUpperCase();
  const dateLabel = DATE_FORMAT.format(now).toUpperCase();
  const isoString = now.toISOString();
  const timeText = is12h ? `${hours}:${minutes}:${seconds} ${period}` : `${hours}:${minutes}:${seconds}`;

  return (
    <div
      className="nixie-watch-housing inline-flex shrink-0 flex-col items-center px-3.5 py-2.5 select-none"
      aria-label={`Artyom's Nixie Watch, local time ${timeText}, ${weekday} ${dateLabel}`}
    >
      {/* Reactive Blue Stealth LED Halo Overlay (driven by --led-boost from Home header cursor proximity) */}
      <div className="nixie-led-halo" aria-hidden="true" />

      {/* Subtle Industrial PCB Circuit Traces Background */}
      <svg
        viewBox="0 0 260 112"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        aria-hidden="true"
      >
        <g stroke="#29303d" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 18 H38 L48 28 V82 L36 94 H10" />
          <path d="M16 32 H30 L38 40 V74 L26 86" />
          <path d="M58 6 V16 L66 22 H84" />
          <path d="M252 18 H222 L212 28 V82 L224 94 H250" />
          <path d="M244 32 H230 L222 40 V74 L234 86" />
          <path d="M202 6 V16 L194 22 H176" />
          <path d="M86 14 V26 L96 34 H164 L174 26 V14" />
          <path d="M74 96 H112 L120 88 H140 L148 96 H186" />
          <path d="M130 22 V92" strokeDasharray="3 4" />
        </g>
        <g fill="#343c4c">
          <circle cx="8" cy="18" r="2" />
          <circle cx="16" cy="32" r="1.8" />
          <circle cx="26" cy="86" r="2" />
          <circle cx="252" cy="18" r="2" />
          <circle cx="244" cy="32" r="1.8" />
          <circle cx="234" cy="86" r="2" />
          <circle cx="84" cy="22" r="1.8" />
          <circle cx="176" cy="22" r="1.8" />
          <circle cx="74" cy="96" r="1.8" />
          <circle cx="186" cy="96" r="1.8" />
        </g>
      </svg>

      {/* Top Horizontal Blue Stealth LED Tube & Metallic Brackets */}
      <div className="relative z-[1] mb-2.5 flex w-full items-center justify-center px-2" aria-hidden="true">
        <div className="flex w-full max-w-[11.5rem] items-center">
          <span className="nixie-blue-led-cap h-3 w-3.5 shrink-0 rounded-l-[3px]" />
          <span className="nixie-blue-led-tube h-2.5 flex-1">
            <span className="nixie-blue-led-active" />
          </span>
          <span className="nixie-blue-led-cap h-3 w-3.5 shrink-0 rounded-r-[3px]" />
        </div>
      </div>

      {/* 6 Individual Tall Glass Cylinder Nixie Tubes ([H][H] : [M][M] : [S][S]) */}
      <time dateTime={isoString} className="relative z-[1] flex items-center gap-1">
        <div className="flex items-center gap-1">
          <NixieDigitTube digit={hours[0]} />
          <NixieDigitTube digit={hours[1]} />
        </div>
        <NixieColon />
        <div className="flex items-center gap-1">
          <NixieDigitTube digit={minutes[0]} />
          <NixieDigitTube digit={minutes[1]} />
        </div>
        <NixieColon />
        <div className="flex items-center gap-1">
          <NixieDigitTube digit={seconds[0]} />
          <NixieDigitTube digit={seconds[1]} />
        </div>
      </time>

      {/* Date / Weekday Readout (+ AM/PM in 12h mode) */}
      <div className="relative z-[1] mt-2 flex w-full items-center justify-center gap-1.5 border-t border-[var(--border-hairline)]/70 pt-1.5 font-mono text-[0.625rem] tracking-[0.12em] text-[var(--text-secondary)]">
        <span className="text-[var(--pill-diary-text)]">{weekday}</span>
        <span className="text-[var(--text-muted)]" aria-hidden="true">
          ·
        </span>
        <span className="tabular-nums">{dateLabel}</span>
        {is12h && (
          <>
            <span className="text-[var(--text-muted)]" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-[var(--pill-postcard-text)]">{period}</span>
          </>
        )}
      </div>
    </div>
  );
}
