import { Monitor, Terminal } from 'lucide-react';
import { TitleBar } from './components/TitleBar';

const TOKEN_PILLS = [
  { label: 'Diary', className: 'category-pill category-pill--diary' },
  { label: 'Postcard', className: 'category-pill category-pill--postcard' },
  { label: 'Sheet Music', className: 'category-pill category-pill--sheet' },
  { label: 'Weapon Mod', className: 'category-pill category-pill--weapon' },
  { label: 'Suit Upgrade', className: 'category-pill category-pill--suit' },
  { label: 'Side Item', className: 'category-pill category-pill--side' },
  { label: 'DLC', className: 'category-pill category-pill--dlc' },
  { label: 'Missable', className: 'category-pill category-pill--missable' },
] as const;

function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function App() {
  const isNative = isTauriRuntime();

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--bg-chrome)] text-[var(--text-primary)]">
      <TitleBar />

      <main className="flex flex-1 items-center justify-center overflow-y-auto p-6">
        <section className="launcher-card w-full max-w-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-nixie)]">
                PHASE 0 // WORKSPACE SCAFFOLD
              </p>
              <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                Aurora Field Dossier
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Frameless dark launcher shell, Nixie design tokens, and offline typography ready for Phase 1.
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-3 py-1.5 font-mono text-xs text-[var(--text-secondary)]">
              {isNative ? (
                <>
                  <Monitor className="h-3.5 w-3.5 text-[var(--accent-completed)]" />
                  Tauri Native Shell
                </>
              ) : (
                <>
                  <Terminal className="h-3.5 w-3.5 text-[var(--accent-nixie)]" />
                  Browser Dev Preview
                </>
              )}
            </span>
          </div>

          <div className="mt-6 space-y-5 border-t border-[var(--border-hairline)] pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Nixie Progress Token Preview
                </span>
                <span className="nixie-counter text-[var(--accent-nixie)]">
                  00 / 00
                </span>
              </div>
              <div className="nixie-progress-track">
                <div
                  className="nixie-progress-fill"
                  style={{ width: '38%' }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Category Pill Tokens
              </p>
              <div className="flex flex-wrap gap-2">
                {TOKEN_PILLS.map((pill) => (
                  <span key={pill.label} className={pill.className}>
                    {pill.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
