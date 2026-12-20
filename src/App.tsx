import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  ActiveTab,
  BlockedIpRecord,
  SecurityEvent,
  TrafficScenario,
} from './types/audit';
import {
  computeAuditMetrics,
  exportEventsToCsv,
  formatTimeWib,
  generateNextEvent,
  registerBlockedIp,
  SCENARIO_OPTIONS,
  seedInitialSession,
} from './lib/simulator';
import { Header } from './components/Header';
import { KpiStrip } from './components/KpiStrip';
import { SecurityGauge } from './components/SecurityGauge';
import {
  AttackTypeChart,
  SeverityChart,
  TopAttackersChart,
  TrafficChart,
} from './components/ChartsPanel';
import { ThreatFeedTable } from './components/ThreatFeedTable';
import { CobitMatrix } from './components/CobitMatrix';
import { ExecutiveSummary } from './components/ExecutiveSummary';
import { EventDetailDrawer } from './components/EventDetailDrawer';

const MAX_EVENTS = 250;

export default function App() {
  const initialSession = useMemo(() => seedInitialSession(), []);

  const [events, setEvents] = useState<SecurityEvent[]>(initialSession.events);
  const [blockedIps, setBlockedIps] = useState<Record<string, BlockedIpRecord>>(
    initialSession.blockedIps
  );
  const [isRunning, setIsRunning] = useState(true);
  const [scenario, setScenario] = useState<TrafficScenario>('campuran');
  const [speed, setSpeed] = useState(1);
  const [activeTab, setActiveTab] = useState<ActiveTab>('ringkasan');
  const [isDark, setIsDark] = useState(false);
  const [clockText, setClockText] = useState(() => formatTimeWib(new Date()));
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
  const [logSearch, setLogSearch] = useState('');

  // Keep latest blockedIps in a ref so the interval callback avoids stale closures
  const blockedIpsRef = useRef(blockedIps);
  blockedIpsRef.current = blockedIps;

  // Apply dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  // Live WIB clock
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(formatTimeWib(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Simulation loop
  useEffect(() => {
    if (!isRunning) return;
    const intervalMs = Math.max(200, Math.round(1000 / speed));

    const timer = window.setInterval(() => {
      const currentBlockedSet = new Set(Object.keys(blockedIpsRef.current));
      const nextEvent = generateNextEvent(scenario, currentBlockedSet, new Date());

      setEvents((prev) => {
        const updated = [...prev, nextEvent];
        return updated.length > MAX_EVENTS ? updated.slice(updated.length - MAX_EVENTS) : updated;
      });

      if (
        nextEvent.isAnomaly &&
        (nextEvent.severity === 'Tinggi' || nextEvent.severity === 'Kritis')
      ) {
        setBlockedIps((prev) => {
          const next = { ...prev };
          const setCopy = new Set(Object.keys(next));
          registerBlockedIp(next, setCopy, nextEvent);
          return next;
        });
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isRunning, scenario, speed]);

  const metrics = useMemo(
    () => computeAuditMetrics(events, blockedIps),
    [events, blockedIps]
  );

  const blockedIpKeys = useMemo(() => new Set(Object.keys(blockedIps)), [blockedIps]);

  const handleReset = useCallback(() => {
    setEvents([]);
    setBlockedIps({});
    setSelectedEvent(null);
    setLogSearch('');
  }, []);

  const handleExportCsv = useCallback(() => {
    if (events.length === 0) return;
    exportEventsToCsv(events);
  }, [events]);

  const handleSelectAttackerIp = useCallback((ip: string) => {
    setLogSearch(ip);
    setActiveTab('log');
  }, []);

  const handleToggleBlockIp = useCallback((evt: SecurityEvent) => {
    setBlockedIps((prev) => {
      const next = { ...prev };
      if (next[evt.sourceIp]) {
        delete next[evt.sourceIp];
      } else {
        const setCopy = new Set(Object.keys(next));
        registerBlockedIp(next, setCopy, evt);
      }
      return next;
    });
  }, []);

  const handleUnblockRecord = useCallback((ip: string) => {
    setBlockedIps((prev) => {
      const next = { ...prev };
      delete next[ip];
      return next;
    });
  }, []);

  const activeScenarioMeta = SCENARIO_OPTIONS.find((s) => s.value === scenario);
  const blockedList = useMemo(
    () => Object.values(blockedIps).sort((a, b) => b.hits - a.hits),
    [blockedIps]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--ink)] transition-colors">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isRunning={isRunning}
        onToggleRun={() => setIsRunning((r) => !r)}
        scenario={scenario}
        onScenarioChange={setScenario}
        speed={speed}
        onSpeedChange={setSpeed}
        onExportCsv={handleExportCsv}
        onReset={handleReset}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        clockText={clockText}
        systemStatus={metrics.systemStatus}
        totalEvents={events.length}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Contextual Workspace Intro */}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
              {activeTab === 'ringkasan' && 'Pemantauan Keamanan SIAKAD'}
              {activeTab === 'analitik' && 'Analitik Trafik & Distribusi Ancaman'}
              {activeTab === 'log' && 'Log Insiden & Manajemen Firewall IP'}
              {activeTab === 'cobit' && 'Audit Kontrol COBIT 2019 DSS05'}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1">
              {activeScenarioMeta?.description} · Mode aturan JavaScript mandiri.
            </p>
          </div>
          <span className="text-xs text-[var(--ink-muted)]">
            {isRunning ? 'Simulasi aktif' : 'Simulasi dijeda'} · {events.length} event tersimpan
          </span>
        </div>

        {/* Always-visible 5 KPI summary strip */}
        <KpiStrip metrics={metrics} />

        {/* TAB: RINGKASAN */}
        {activeTab === 'ringkasan' && (
          <>
            {/* Main Visual Row: Traffic Chart (8 cols) + Security Score Gauge (4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-8 min-w-0">
                <TrafficChart events={events} />
              </div>
              <div className="lg:col-span-4 min-w-0">
                <SecurityGauge metrics={metrics} />
              </div>
            </div>

            {/* Breakdown Charts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
              <AttackTypeChart metrics={metrics} />
              <SeverityChart metrics={metrics} />
              <div className="md:col-span-2 lg:col-span-1">
                <TopAttackersChart metrics={metrics} onSelectIp={handleSelectAttackerIp} />
              </div>
            </div>

            {/* Live Feed Preview */}
            <ThreatFeedTable
              events={events}
              blockedIpKeys={blockedIpKeys}
              onSelectEvent={setSelectedEvent}
              compact
              onOpenFullLog={() => setActiveTab('log')}
            />

            {/* Governance Row: COBIT Mapping + Executive Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 min-w-0">
                <CobitMatrix controls={metrics.cobitControls} />
              </div>
              <div className="lg:col-span-5 min-w-0">
                <ExecutiveSummary metrics={metrics} />
              </div>
            </div>
          </>
        )}

        {/* TAB: ANALITIK */}
        {activeTab === 'analitik' && (
          <div className="space-y-5">
            <TrafficChart events={events} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              <AttackTypeChart metrics={metrics} />
              <SeverityChart metrics={metrics} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7">
                <TopAttackersChart metrics={metrics} onSelectIp={handleSelectAttackerIp} />
              </div>
              <div className="lg:col-span-5">
                <SecurityGauge metrics={metrics} />
              </div>
            </div>
          </div>
        )}

        {/* TAB: LOG INSIDEN */}
        {activeTab === 'log' && (
          <div className="space-y-5">
            <ThreatFeedTable
              events={events}
              blockedIpKeys={blockedIpKeys}
              externalSearch={logSearch}
              onExternalSearchChange={setLogSearch}
              onSelectEvent={setSelectedEvent}
            />

            {/* Active Firewall Blocklist */}
            <section className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg overflow-hidden">
              <div className="p-5 pb-3.5 border-b border-[var(--border-subtle)] flex items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--ink)]">
                    Daftar IP Diblokir Otomatis (Firewall)
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    IP dengan skor risiko Tinggi/Kritis otomatis ditolak pada siklus berikutnya
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                  {blockedList.length} IP aktif
                </span>
              </div>

              {blockedList.length === 0 ? (
                <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
                  Belum ada IP yang masuk daftar blokir firewall.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[680px]">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[11px] font-semibold text-[var(--ink-muted)]">
                        <th className="py-2.5 px-4">IP Sumber</th>
                        <th className="py-2.5 px-3">Asal</th>
                        <th className="py-2.5 px-3">Ancaman Utama</th>
                        <th className="py-2.5 px-3 text-right">Percobaan</th>
                        <th className="py-2.5 px-3 text-right">Risiko Maks</th>
                        <th className="py-2.5 px-3">Blokir Sejak</th>
                        <th className="py-2.5 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                      {blockedList.map((rec) => (
                        <tr key={rec.ip} className="hover:bg-[var(--surface-muted)]">
                          <td className="py-2.5 px-4 font-mono font-semibold text-[var(--ink)]">
                            {rec.ip}
                          </td>
                          <td className="py-2.5 px-3 text-[var(--ink-secondary)]">
                            {rec.origin}
                          </td>
                          <td className="py-2.5 px-3 text-[var(--ink)]">
                            {rec.primaryThreat}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--ink)]">
                            {rec.hits}x
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[#b91c1c] dark:text-red-400">
                            {rec.maxRisk}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[var(--ink-secondary)]">
                            {rec.firstBlockedAt} WIB
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleUnblockRecord(rec.ip)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              Buka Blokir
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB: AUDIT DSS05 */}
        {activeTab === 'cobit' && (
          <div className="space-y-5">
            <CobitMatrix controls={metrics.cobitControls} detailed />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7">
                <ExecutiveSummary metrics={metrics} />
              </div>
              <div className="lg:col-span-5">
                <SecurityGauge metrics={metrics} />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--surface)] mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span>SIAKAD Guard Audit · by Andi Muhammad Iqbal</span>
          <span>Alamat IP eksternal memakai rentang dokumentasi RFC 5737</span>
        </div>
      </footer>

      <EventDetailDrawer
        event={selectedEvent}
        isBlocked={selectedEvent ? blockedIpKeys.has(selectedEvent.sourceIp) : false}
        onClose={() => setSelectedEvent(null)}
        onToggleBlockIp={handleToggleBlockIp}
      />
    </div>
  );
}
