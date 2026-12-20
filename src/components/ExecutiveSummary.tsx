import { AuditMetrics } from '../types/audit';
import { buildAuditRecommendation, formatNumberId } from '../lib/simulator';

interface ExecutiveSummaryProps {
  metrics: AuditMetrics;
}

export function ExecutiveSummary({ metrics }: ExecutiveSummaryProps) {
  const recommendation = buildAuditRecommendation(metrics);

  const avgText =
    metrics.totalEvents === 0
      ? '0 ms'
      : metrics.avgDetectionMs < 1
        ? '< 1 ms'
        : `${metrics.avgDetectionMs.toFixed(2)} ms`;

  const blocks = [
    {
      label: 'Kondisi',
      body:
        metrics.totalEvents === 0
          ? 'Belum ada event trafik yang direkam pada sesi ini. Jalankan simulasi untuk memulai penilaian.'
          : `Dari ${formatNumberId(metrics.totalEvents)} event, ${formatNumberId(metrics.anomalyCount)} (${metrics.anomalyRate.toFixed(1)}%) terdeteksi anomali; ${formatNumberId(metrics.criticalCount)} di antaranya berstatus kritis.`,
    },
    {
      label: 'Ancaman dominan',
      body:
        metrics.dominantAttack === 'Tidak Ada'
          ? 'Tidak ada pola serangan dominan yang terdeteksi sejauh ini.'
          : `${metrics.dominantAttack} (${metrics.dominantAttackCount} kejadian). Sumber terbanyak ${metrics.topAttackerIp ?? '-'} dengan ${metrics.topAttackerCount} percobaan.`,
    },
    {
      label: 'Respons kontrol',
      body: `${formatNumberId(metrics.blockedIpCount)} IP diblokir otomatis oleh aturan firewall, rata-rata waktu deteksi ${avgText} per event.`,
    },
    {
      label: 'Rekomendasi',
      body: recommendation,
    },
  ];

  return (
    <section
      aria-label="Ringkasan untuk Manajer Audit TI"
      className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg p-5 h-full flex flex-col"
    >
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-[var(--ink)]">
          Ringkasan untuk Manajer Audit TI
        </h2>
        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
          Sintesis otomatis berbasis aturan JavaScript mandiri
        </p>
      </div>

      <dl className="divide-y divide-[var(--border-subtle)] flex-1">
        {blocks.map((item) => (
          <div key={item.label} className="py-3 first:pt-0 last:pb-0">
            <dt className="text-xs font-semibold text-[var(--accent)] mb-1">
              {item.label}
            </dt>
            <dd className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              {item.body}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] text-[11px] leading-relaxed text-[var(--ink-muted)]">
        Fitur yang dinilai: request per menit, gagal login, volume unduhan (MB), dan asal IP
        (lokal kampus atau VPN/luar negeri). Alamat IP eksternal menggunakan rentang dokumentasi
        RFC 5737 (<span className="font-mono">192.0.2.x</span>,{' '}
        <span className="font-mono">198.51.100.x</span>,{' '}
        <span className="font-mono">203.0.113.x</span>) untuk keperluan pembelajaran.
      </div>
    </section>
  );
}
