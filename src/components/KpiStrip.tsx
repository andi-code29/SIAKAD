import { AuditMetrics } from '../types/audit';
import { formatNumberId } from '../lib/simulator';

interface KpiStripProps {
  metrics: AuditMetrics;
}

export function KpiStrip({ metrics }: KpiStripProps) {
  const items = [
    {
      label: 'Total Request',
      value: formatNumberId(metrics.totalRequests),
      sub: `${formatNumberId(metrics.totalEvents)} event dipantau`,
      valueClass: 'text-[var(--ink)]',
    },
    {
      label: 'Anomali Terdeteksi',
      value: formatNumberId(metrics.anomalyCount),
      sub: `${metrics.anomalyRate.toFixed(1)}% dari seluruh event`,
      valueClass:
        metrics.anomalyCount > 0
          ? 'text-[#b91c1c] dark:text-red-400'
          : 'text-[var(--ink)]',
    },
    {
      label: 'IP Diblokir',
      value: formatNumberId(metrics.blockedIpCount),
      sub: 'Otomatis saat Tinggi/Kritis',
      valueClass:
        metrics.blockedIpCount > 0
          ? 'text-[#c26b00] dark:text-amber-400'
          : 'text-[var(--ink)]',
    },
    {
      label: 'Insiden Kritis',
      value: formatNumberId(metrics.criticalCount),
      sub: 'Perlu eskalasi ke CISO',
      valueClass:
        metrics.criticalCount > 0
          ? 'text-[#b91c1c] dark:text-red-400'
          : 'text-[var(--ink)]',
    },
    {
      label: 'Waktu Deteksi',
      value:
        metrics.totalEvents === 0
          ? '0 ms'
          : metrics.avgDetectionMs < 1
            ? '< 1 ms'
            : `${metrics.avgDetectionMs.toFixed(2)} ms`,
      sub: 'Rata-rata waktu penilaian aturan',
      valueClass: 'text-[var(--accent)]',
    },
  ];

  return (
    <section
      aria-label="Indikator Utama Keamanan"
      className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] overflow-hidden"
    >
      {items.map((item, idx) => (
        <div
          key={item.label}
          className={`p-5 flex flex-col justify-between gap-2 ${
            idx === 4 ? 'col-span-2 sm:col-span-1 border-t lg:border-t-0 border-[var(--border-subtle)]' : ''
          }`}
        >
          <span className="text-xs font-medium text-[var(--ink-muted)]">
            {item.label}
          </span>
          <div className={`text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums leading-none ${item.valueClass}`}>
            {item.value}
          </div>
          <span className="text-xs text-[var(--ink-secondary)]">
            {item.sub}
          </span>
        </div>
      ))}
    </section>
  );
}
