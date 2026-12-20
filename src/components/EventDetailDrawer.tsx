import { ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { SecurityEvent } from '../types/audit';

interface EventDetailDrawerProps {
  event: SecurityEvent | null;
  isBlocked: boolean;
  onClose: () => void;
  onToggleBlockIp: (event: SecurityEvent) => void;
}

export function EventDetailDrawer({
  event,
  isBlocked,
  onClose,
  onToggleBlockIp,
}: EventDetailDrawerProps) {
  if (!event) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[var(--surface)] border-l border-[var(--border-subtle)] h-full flex flex-col shadow-xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[var(--border-subtle)] flex items-start justify-between gap-4">
          <div>
            <div className="font-mono text-xs text-[var(--ink-muted)]">
              {event.id} · {event.timestamp} WIB
            </div>
            <h2
              id="event-detail-title"
              className="mt-1 text-base font-bold text-[var(--ink)]"
            >
              {event.attackType}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel detail"
            className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 flex-1 text-xs">
          {/* Risk Score Block */}
          <div className="p-4 rounded-lg bg-[var(--surface-muted)] border border-[var(--border-subtle)]">
            <div className="flex items-baseline justify-between mb-2">
              <span className="font-medium text-[var(--ink-secondary)]">Skor Risiko Model Aturan</span>
              <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">
                {event.riskScore} / 100
              </span>
            </div>
            <div className="h-2 w-full bg-[var(--surface)] border border-[var(--border-subtle)] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  event.severity === 'Kritis'
                    ? 'bg-[#b91c1c]'
                    : event.severity === 'Tinggi'
                      ? 'bg-[#ea580c]'
                      : event.severity === 'Sedang'
                        ? 'bg-[#d97706]'
                        : 'bg-[#0f7a4d]'
                }`}
                style={{ width: `${event.riskScore}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[var(--ink-muted)]">
              <span>Tingkat: {event.severity}</span>
              <span className="font-mono tabular-nums">Evaluasi {event.detectionMs.toFixed(2)} ms</span>
            </div>
          </div>

          {/* Technical Attributes */}
          <dl className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[var(--ink-muted)]">IP Sumber</dt>
              <dd className="font-mono font-semibold text-[var(--ink)]">{event.sourceIp}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[var(--ink-muted)]">Asal Jaringan</dt>
              <dd className="font-medium text-[var(--ink)]">{event.origin}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[var(--ink-muted)]">Endpoint Tujuan</dt>
              <dd className="font-mono text-[var(--ink)]">{event.endpoint}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[var(--ink-muted)]">Request per Menit</dt>
              <dd className="font-mono tabular-nums font-medium text-[var(--ink)]">{event.reqPerMin}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[var(--ink-muted)]">Gagal Login</dt>
              <dd className="font-mono tabular-nums font-medium text-[var(--ink)]">{event.failedLogins}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[var(--ink-muted)]">Volume Unduhan</dt>
              <dd className="font-mono tabular-nums font-medium text-[var(--ink)]">{event.volumeMb.toFixed(2)} MB</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[var(--ink-muted)]">Tindakan Otomatis</dt>
              <dd className="font-medium text-right text-[var(--ink)]">{event.autoAction}</dd>
            </div>
          </dl>

          {/* Triggered Rules */}
          <div>
            <h3 className="font-semibold text-[var(--ink)] mb-2">Aturan yang Terpicu</h3>
            {event.triggeredRules.length === 0 ? (
              <p className="text-[var(--ink-muted)]">
                Tidak ada ambang risiko yang terlampaui. Aktivitas sesuai pola trafik akademik normal.
              </p>
            ) : (
              <ul className="space-y-1.5 text-[var(--ink-secondary)] list-disc list-inside">
                {event.triggeredRules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            )}
          </div>

          {/* COBIT Mapping */}
          <div>
            <h3 className="font-semibold text-[var(--ink)] mb-2">Praktik COBIT 2019 DSS05 Terkait</h3>
            {event.cobitCodes.length === 0 ? (
              <p className="text-[var(--ink-muted)]">Tidak ada eskalasi kontrol pada event ini.</p>
            ) : (
              <div className="flex flex-wrap gap-2 font-mono font-medium text-[var(--accent)]">
                {event.cobitCodes.map((code, idx) => (
                  <span key={code}>
                    {code}
                    {idx < event.cobitCodes.length - 1 ? ' ·' : ''}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Firewall Action Footer */}
        <div className="p-5 border-t border-[var(--border-subtle)] bg-[var(--surface-muted)] flex items-center justify-between gap-3">
          <div className="text-xs text-[var(--ink-secondary)]">
            Status firewall:{' '}
            <strong className={isBlocked ? 'text-[#b91c1c] dark:text-red-400' : 'text-[#0f7a4d] dark:text-emerald-400'}>
              {isBlocked ? 'Diblokir' : 'Diizinkan'}
            </strong>
          </div>
          <button
            type="button"
            onClick={() => onToggleBlockIp(event)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer transition-colors ${
              isBlocked
                ? 'bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-strong)] hover:bg-[var(--canvas)]'
                : 'bg-[#b91c1c] text-white hover:bg-[#991b1b]'
            }`}
          >
            {isBlocked ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Buka Blokir IP
              </>
            ) : (
              <>
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                Blokir IP Manual
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
