import { CobitControlRow } from '../types/audit';

interface CobitMatrixProps {
  controls: CobitControlRow[];
  detailed?: boolean;
}

export function CobitMatrix({ controls, detailed = false }: CobitMatrixProps) {
  const statusClasses = (status: CobitControlRow['status']) => {
    if (status === 'Kritis') {
      return {
        text: 'text-[#b91c1c] dark:text-red-400',
        marker: 'bg-[#b91c1c] dark:bg-red-400',
      };
    }
    if (status === 'Waspada') {
      return {
        text: 'text-[#c26b00] dark:text-amber-400',
        marker: 'bg-[#c26b00] dark:bg-amber-400',
      };
    }
    return {
      text: 'text-[#0f7a4d] dark:text-emerald-400',
      marker: 'bg-[#0f7a4d] dark:bg-emerald-400',
    };
  };

  return (
    <section
      aria-label="Pemetaan Kontrol COBIT 2019 DSS05"
      className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg overflow-hidden h-full flex flex-col"
    >
      <div className="p-5 pb-3.5 border-b border-[var(--border-subtle)] flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            Pemetaan Kontrol COBIT 2019 DSS05
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            Status kepatuhan keamanan diperbarui otomatis sesuai trafik
          </p>
        </div>
        <span className="text-xs text-[var(--ink-muted)] whitespace-nowrap">
          5 praktik aktif
        </span>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[11px] font-semibold text-[var(--ink-muted)]">
              <th className="py-2.5 px-4 whitespace-nowrap">Praktik</th>
              <th className="py-2.5 px-3">Indikator yang Dipantau</th>
              {detailed && <th className="py-2.5 px-3">Ambang Pemicu</th>}
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Event</th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
            {controls.map((row) => {
              const st = statusClasses(row.status);
              return (
                <tr key={row.code} className="hover:bg-[var(--surface-muted)] transition-colors">
                  <td className="py-3 px-4 font-mono font-semibold text-[var(--ink)] whitespace-nowrap align-top">
                    {row.code}
                  </td>
                  <td className="py-3 px-3 align-top">
                    <div className="font-medium text-[var(--ink)]">{row.practice}</div>
                    <div className="text-[var(--ink-muted)] mt-0.5">{row.indicator}</div>
                  </td>
                  {detailed && (
                    <td className="py-3 px-3 text-[var(--ink-secondary)] align-top max-w-[260px]">
                      {row.thresholdNote}
                    </td>
                  )}
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[var(--ink)] whitespace-nowrap align-top">
                    {row.eventCount}
                    {detailed && row.criticalCount > 0 && (
                      <div className="text-[11px] font-normal text-[#b91c1c] dark:text-red-400">
                        {row.criticalCount} kritis
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap align-top">
                    <span className={`inline-flex items-center gap-1.5 font-semibold ${st.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-[1px] ${st.marker}`} aria-hidden="true" />
                      {row.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
