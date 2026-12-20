import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { SecurityEvent } from '../types/audit';

type FeedFilter = 'anomali' | 'kritis' | 'tinggi' | 'diblokir' | 'semua';

interface ThreatFeedTableProps {
  events: SecurityEvent[];
  blockedIpKeys: Set<string>;
  externalSearch?: string;
  onExternalSearchChange?: (val: string) => void;
  onSelectEvent: (event: SecurityEvent) => void;
  compact?: boolean;
  onOpenFullLog?: () => void;
}

const FILTER_TABS: { id: FeedFilter; label: string }[] = [
  { id: 'anomali', label: 'Anomali' },
  { id: 'kritis', label: 'Kritis' },
  { id: 'tinggi', label: 'Tinggi' },
  { id: 'diblokir', label: 'IP Diblokir' },
  { id: 'semua', label: 'Semua Event' },
];

export function ThreatFeedTable({
  events,
  blockedIpKeys,
  externalSearch,
  onExternalSearchChange,
  onSelectEvent,
  compact = false,
  onOpenFullLog,
}: ThreatFeedTableProps) {
  const [filter, setFilter] = useState<FeedFilter>('anomali');
  const [localSearch, setLocalSearch] = useState('');

  const searchQuery = externalSearch !== undefined ? externalSearch : localSearch;
  const setSearchQuery = onExternalSearchChange ?? setLocalSearch;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const reversed = [...events].reverse();
    return reversed
      .filter((evt) => {
        if (filter === 'anomali' && !evt.isAnomaly) return false;
        if (filter === 'kritis' && evt.severity !== 'Kritis') return false;
        if (filter === 'tinggi' && evt.severity !== 'Tinggi') return false;
        if (filter === 'diblokir' && !blockedIpKeys.has(evt.sourceIp)) return false;

        if (!q) return true;
        return (
          evt.sourceIp.toLowerCase().includes(q) ||
          evt.attackType.toLowerCase().includes(q) ||
          evt.origin.toLowerCase().includes(q) ||
          evt.endpoint.toLowerCase().includes(q) ||
          evt.autoAction.toLowerCase().includes(q)
        );
      })
      .slice(0, compact ? 10 : 80);
  }, [events, filter, searchQuery, blockedIpKeys, compact]);

  const severityStyle = (sev: SecurityEvent['severity']) => {
    switch (sev) {
      case 'Kritis':
        return {
          text: 'text-[#b91c1c] dark:text-red-400',
          bar: 'bg-[#b91c1c] dark:bg-red-500',
          marker: 'bg-[#b91c1c] dark:bg-red-400',
        };
      case 'Tinggi':
        return {
          text: 'text-[#c26b00] dark:text-amber-400',
          bar: 'bg-[#ea580c] dark:bg-orange-500',
          marker: 'bg-[#ea580c] dark:bg-orange-400',
        };
      case 'Sedang':
        return {
          text: 'text-[#a16207] dark:text-yellow-400',
          bar: 'bg-[#d97706] dark:bg-amber-400',
          marker: 'bg-[#d97706] dark:bg-amber-400',
        };
      default:
        return {
          text: 'text-[#0f7a4d] dark:text-emerald-400',
          bar: 'bg-[#0f7a4d] dark:bg-emerald-500',
          marker: 'bg-[#0f7a4d] dark:bg-emerald-400',
        };
    }
  };

  return (
    <section
      aria-label="Live Threat Feed"
      className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg overflow-hidden"
    >
      {/* Header & Controls */}
      <div className="p-5 pb-4 border-b border-[var(--border-subtle)] flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              {compact ? 'Feed Insiden Terbaru' : 'Log Insiden & Trafik SIAKAD'}
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Klik baris untuk melihat detail aturan yang terpicu dan status blokir firewall
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
              {filtered.length} baris ditampilkan
            </span>
            {compact && onOpenFullLog && (
              <button
                type="button"
                onClick={onOpenFullLog}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap cursor-pointer"
              >
                Buka Log Lengkap
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Segmented filter buttons */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-[var(--surface-muted)] border border-[var(--border-subtle)]">
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-[4px] whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs border border-[var(--border-subtle)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)] border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari IP, serangan, endpoint..."
              className="w-full h-8 pl-8 pr-8 rounded-md border border-[var(--border-subtle)] bg-[var(--surface)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[860px]">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[11px] font-semibold text-[var(--ink-muted)]">
              <th className="py-2.5 px-4 whitespace-nowrap">Waktu</th>
              <th className="py-2.5 px-3 whitespace-nowrap">IP Sumber</th>
              <th className="py-2.5 px-3 whitespace-nowrap">Asal</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Req/Mnt</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Gagal Login</th>
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Volume</th>
              <th className="py-2.5 px-3 whitespace-nowrap w-[132px]">Skor Risiko</th>
              <th className="py-2.5 px-3 whitespace-nowrap">Jenis Serangan</th>
              <th className="py-2.5 px-3 whitespace-nowrap">Tingkat</th>
              <th className="py-2.5 px-4 whitespace-nowrap">Tindakan Otomatis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-10 px-4 text-center text-[var(--ink-muted)]">
                  Tidak ada event yang cocok dengan filter saat ini.
                </td>
              </tr>
            ) : (
              filtered.map((evt) => {
                const st = severityStyle(evt.severity);
                return (
                  <tr
                    key={evt.id}
                    onClick={() => onSelectEvent(evt)}
                    className={`cursor-pointer transition-colors hover:bg-[var(--surface-muted)] ${
                      evt.severity === 'Kritis'
                        ? 'bg-red-50/40 dark:bg-red-950/15'
                        : evt.severity === 'Tinggi'
                          ? 'bg-amber-50/30 dark:bg-amber-950/10'
                          : ''
                    }`}
                  >
                    <td className="py-2.5 px-4 font-mono tabular-nums text-[var(--ink-secondary)] whitespace-nowrap">
                      {evt.timestamp}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-medium text-[var(--ink)] whitespace-nowrap">
                      {evt.sourceIp}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--ink-secondary)] whitespace-nowrap">
                      {evt.origin}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--ink)] whitespace-nowrap">
                      {evt.reqPerMin}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--ink)] whitespace-nowrap">
                      {evt.failedLogins}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--ink)] whitespace-nowrap">
                      {evt.volumeMb.toFixed(2)} MB
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-[var(--surface-muted)] border border-[var(--border-subtle)] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${st.bar}`}
                            style={{ width: `${evt.riskScore}%` }}
                          />
                        </div>
                        <span className="font-mono tabular-nums font-semibold text-[var(--ink)] w-7 text-right">
                          {evt.riskScore}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[var(--ink)] whitespace-nowrap">
                      {evt.attackType}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 font-semibold ${st.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-[1px] ${st.marker}`} aria-hidden="true" />
                        {evt.severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-[var(--ink-secondary)] whitespace-nowrap">
                      {evt.autoAction}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
