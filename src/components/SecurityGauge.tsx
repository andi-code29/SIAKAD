import { AuditMetrics } from '../types/audit';

interface SecurityGaugeProps {
  metrics: AuditMetrics;
}

export function SecurityGauge({ metrics }: SecurityGaugeProps) {
  const score = metrics.securityScore;
  const radius = 84;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - score / 100);

  const gaugeColor =
    score >= 82
      ? '#0f7a4d'
      : score >= 55
        ? '#c26b00'
        : '#b91c1c';

  const postureLabel =
    score >= 82
      ? 'Postur keamanan baik'
      : score >= 55
        ? 'Perlu kewaspadaan aktif'
        : 'Intervensi segera diperlukan';

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg p-5 flex flex-col justify-between h-full">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--ink)]">
          Skor Keamanan
        </h2>
        <span className="text-xs text-[var(--ink-muted)]">Indeks 0–100</span>
      </div>

      <div className="flex flex-col items-center justify-center my-4">
        <div className="relative w-full max-w-[230px] aspect-[2/1.15] flex items-end justify-center">
          <svg
            viewBox="0 0 220 124"
            className="w-full h-full overflow-visible"
            role="img"
            aria-label={`Skor keamanan saat ini ${score} dari 100`}
          >
            {/* Background track */}
            <path
              d="M 26 108 A 84 84 0 0 1 194 108"
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="18"
              strokeLinecap="round"
            />
            {/* Active progress arc */}
            <path
              d="M 26 108 A 84 84 0 0 1 194 108"
              fill="none"
              stroke={gaugeColor}
              strokeWidth="18"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1), stroke 250ms ease',
              }}
            />
          </svg>
          <div className="absolute inset-x-0 bottom-2 text-center">
            <div
              className="text-4xl font-bold tracking-tight tabular-nums leading-none"
              style={{ color: gaugeColor }}
            >
              {score}
            </div>
            <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
              {postureLabel}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-3.5">
        <div className="pr-3">
          <div className="text-xs text-[var(--ink-muted)]">Skor risiko terakhir</div>
          <div className="mt-1 text-base font-semibold font-mono tabular-nums text-[var(--ink)]">
            {metrics.lastRiskScore}
          </div>
        </div>
        <div className="pl-3">
          <div className="text-xs text-[var(--ink-muted)]">Serangan terbanyak</div>
          <div className="mt-1 text-sm font-semibold text-[var(--ink)] truncate">
            {metrics.dominantAttack}
          </div>
        </div>
      </div>
    </div>
  );
}
