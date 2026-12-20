import {
  Download,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { ActiveTab, AuditMetrics, TrafficScenario } from '../types/audit';
import { SCENARIO_OPTIONS } from '../lib/simulator';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  isRunning: boolean;
  onToggleRun: () => void;
  scenario: TrafficScenario;
  onScenarioChange: (scenario: TrafficScenario) => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  onExportCsv: () => void;
  onReset: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  clockText: string;
  systemStatus: AuditMetrics['systemStatus'];
  totalEvents: number;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'analitik', label: 'Analitik' },
  { id: 'log', label: 'Log Insiden' },
  { id: 'cobit', label: 'Audit DSS05' },
];

export function Header({
  activeTab,
  onTabChange,
  isRunning,
  onToggleRun,
  scenario,
  onScenarioChange,
  speed,
  onSpeedChange,
  onExportCsv,
  onReset,
  isDark,
  onToggleTheme,
  clockText,
  systemStatus,
  totalEvents,
}: HeaderProps) {
  const statusColorClass =
    systemStatus === 'TERANCAM'
      ? 'text-[#b91c1c] dark:text-red-400'
      : systemStatus === 'WASPADA'
        ? 'text-[#c26b00] dark:text-amber-400'
        : 'text-[#0f7a4d] dark:text-emerald-400';

  const statusMarkerClass =
    systemStatus === 'TERANCAM'
      ? 'bg-[#b91c1c] dark:bg-red-400'
      : systemStatus === 'WASPADA'
        ? 'bg-[#c26b00] dark:bg-amber-400'
        : 'bg-[#0f7a4d] dark:bg-emerald-400';

  return (
    <div className="sticky top-0 z-30 bg-[var(--surface)] border-b border-[var(--border-subtle)]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('ringkasan')}
          className="text-[17px] font-bold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          SIAKAD Guard Audit
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--accent)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent)]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleRun}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isRunning
                ? 'bg-[var(--surface-muted)] text-[var(--ink)] border border-[var(--border-strong)] hover:bg-[var(--canvas)]'
                : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                Jeda Pantau
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Mulai Pantau
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile tab switcher */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden flex items-center gap-1 overflow-x-auto px-4 pb-2 border-t border-[var(--border-subtle)] pt-2"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Simulation Control Toolbar (below Top Bar) */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-muted)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5">
          {/* Left: Scenario & Speed */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <label className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
              <span className="font-medium whitespace-nowrap">Skenario</span>
              <select
                value={scenario}
                onChange={(e) => onScenarioChange(e.target.value as TrafficScenario)}
                className="h-8 px-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
              >
                {SCENARIO_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center gap-2.5 text-xs text-[var(--ink-secondary)]">
              <label htmlFor="speed-slider" className="font-medium whitespace-nowrap">
                Kecepatan
              </label>
              <input
                id="speed-slider"
                type="range"
                min={1}
                max={5}
                step={1}
                value={speed}
                onChange={(e) => onSpeedChange(Number(e.target.value))}
                className="audit-slider w-24"
              />
              <span className="font-mono tabular-nums text-[var(--ink)] w-[66px] whitespace-nowrap">
                {speed} evt/dtk
              </span>
            </div>
          </div>

          {/* Right: Actions, Status & Clock */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-2 text-xs font-medium whitespace-nowrap">
              <span className={`w-2 h-2 rounded-[2px] ${statusMarkerClass}`} aria-hidden="true" />
              <span className={statusColorClass}>{systemStatus}</span>
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums text-[var(--ink-secondary)]">
                {clockText} WIB
              </span>
            </div>

            <div className="flex items-center gap-1.5 border-l border-[var(--border-subtle)] pl-4">
              <button
                type="button"
                onClick={onExportCsv}
                disabled={totalEvents === 0}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                title="Unduh seluruh log insiden dalam format CSV"
              >
                <Download className="w-3.5 h-3.5 text-[var(--ink-secondary)]" aria-hidden="true" />
                Unduh CSV
              </button>

              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                title="Hapus semua event dan kembalikan skor awal"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[var(--ink-secondary)]" aria-hidden="true" />
                Reset
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:border-[var(--border-strong)] shrink-0 cursor-pointer transition-colors"
              >
                {isDark ? (
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
