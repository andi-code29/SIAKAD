import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AuditMetrics, SecurityEvent } from '../types/audit';

interface TrafficChartProps {
  events: SecurityEvent[];
}

interface CustomDotProps {
  cx?: number;
  cy?: number;
  payload?: SecurityEvent;
}

function AnomalyDot({ cx, cy, payload }: CustomDotProps) {
  if (!cx || !cy || !payload?.isAnomaly) return null;
  const fill = payload.severity === 'Kritis' ? '#b91c1c' : '#c26b00';
  return (
    <circle
      cx={cx}
      cy={cy}
      r={4.5}
      fill={fill}
      stroke="var(--surface)"
      strokeWidth={2}
    />
  );
}

export function TrafficChart({ events }: TrafficChartProps) {
  const chartData = events.slice(-40);

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg p-5 h-full flex flex-col">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            Trafik Request per Menit
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            40 event terakhir · penanda jingga/merah menandakan anomali
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-[2px] bg-[#0f5c5e] dark:bg-[#2d9596]" aria-hidden="true" />
            req/mnt
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#b91c1c]" aria-hidden="true" />
            Kritis
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#c26b00]" aria-hidden="true" />
            Sedang/Tinggi
          </span>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="flex-1 min-h-[240px] flex items-center justify-center text-sm text-[var(--ink-muted)]">
          Belum ada data trafik. Tekan &ldquo;Mulai Pantau&rdquo; untuk menjalankan simulasi.
        </div>
      ) : (
        <div className="flex-1 min-h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="reqAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f5c5e" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#0f5c5e" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--border-subtle)"
              />
              <XAxis
                dataKey="timeLabel"
                tick={{ fontSize: 11, fill: 'var(--ink-muted)', fontFamily: 'IBM Plex Mono' }}
                tickLine={false}
                axisLine={{ stroke: 'var(--border-subtle)' }}
                minTickGap={28}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--ink-muted)', fontFamily: 'IBM Plex Mono' }}
                tickLine={false}
                axisLine={false}
                domain={[0, 320]}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload as SecurityEvent;
                  return (
                    <div className="bg-[var(--surface)] border border-[var(--border-strong)] rounded-md p-3 text-xs shadow-sm">
                      <div className="font-mono text-[var(--ink-muted)] mb-1">
                        {row.timestamp} WIB · {row.sourceIp}
                      </div>
                      <div className="font-semibold text-[var(--ink)] tabular-nums">
                        {row.reqPerMin} req/mnt
                      </div>
                      <div className="mt-1 text-[var(--ink-secondary)]">
                        {row.attackType} · Risiko {row.riskScore} ({row.severity})
                      </div>
                      <div className="text-[var(--ink-muted)] mt-0.5">
                        {row.origin} · {row.volumeMb} MB · {row.failedLogins} gagal login
                      </div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="reqPerMin"
                stroke="#0f5c5e"
                strokeWidth={2}
                fill="url(#reqAreaGrad)"
                dot={<AnomalyDot />}
                activeDot={{ r: 5, fill: '#0f5c5e', stroke: 'var(--surface)', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

interface AttackTypeChartProps {
  metrics: AuditMetrics;
}

export function AttackTypeChart({ metrics }: AttackTypeChartProps) {
  const data = metrics.attackDistribution;

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg p-5 h-full flex flex-col">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-[var(--ink)]">
          Jenis Serangan
        </h2>
        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
          Distribusi anomali berdasarkan aturan deteksi
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex-1 min-h-[210px] flex items-center justify-center text-sm text-[var(--ink-muted)]">
          Belum ada anomali terdeteksi
        </div>
      ) : (
        <div className="flex-1 flex flex-col sm:flex-row items-center gap-4 min-h-[210px]">
          <div className="w-[170px] h-[170px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                  stroke="var(--surface)"
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value ?? 0} event`, String(name ?? '')]}
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: 'var(--ink)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="flex-1 w-full space-y-2.5 text-xs">
            {data.map((item) => {
              const pct =
                metrics.anomalyCount > 0
                  ? Math.round((item.value / metrics.anomalyCount) * 100)
                  : 0;
              return (
                <li
                  key={item.name}
                  className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-2 last:border-b-0 last:pb-0"
                >
                  <span className="inline-flex items-center gap-2 text-[var(--ink)] font-medium min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="font-mono tabular-nums text-[var(--ink-secondary)] whitespace-nowrap shrink-0">
                    {item.value} ({pct}%)
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

interface SeverityChartProps {
  metrics: AuditMetrics;
}

export function SeverityChart({ metrics }: SeverityChartProps) {
  const data = metrics.severityDistribution;
  const maxVal = Math.max(4, ...data.map((d) => d.value));

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg p-5 h-full flex flex-col">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-[var(--ink)]">
          Tingkat Keparahan
        </h2>
        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
          Jumlah insiden per kategori risiko
        </p>
      </div>

      <div className="flex-1 min-h-[210px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: 'var(--ink-secondary)' }}
              tickLine={false}
              axisLine={{ stroke: 'var(--border-subtle)' }}
            />
            <YAxis
              allowDecimals={false}
              domain={[0, maxVal]}
              tick={{ fontSize: 11, fill: 'var(--ink-muted)', fontFamily: 'IBM Plex Mono' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: 'var(--surface-muted)' }}
              formatter={(value) => [`${value ?? 0} insiden`, 'Jumlah']}
              contentStyle={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border-strong)',
                borderRadius: '6px',
                fontSize: '12px',
                color: 'var(--ink)',
              }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={56} isAnimationActive={false}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface TopAttackersChartProps {
  metrics: AuditMetrics;
  onSelectIp?: (ip: string) => void;
}

export function TopAttackersChart({ metrics, onSelectIp }: TopAttackersChartProps) {
  const data = metrics.topAttackers;

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg p-5 h-full flex flex-col">
      <div className="flex items-baseline justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            Top IP Penyerang
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            Klik baris IP untuk menyaring log insiden
          </p>
        </div>
        <span className="text-xs text-[var(--ink-muted)]">RFC 5737</span>
      </div>

      {data.length === 0 ? (
        <div className="flex-1 min-h-[210px] flex items-center justify-center text-sm text-[var(--ink-muted)]">
          Belum ada IP penyerang tercatat
        </div>
      ) : (
        <div className="flex-1 min-h-[210px] flex flex-col justify-center space-y-3">
          {data.map((row) => {
            const maxCount = Math.max(1, data[0].count);
            const widthPct = Math.max(12, Math.round((row.count / maxCount) * 100));
            return (
              <button
                key={row.ip}
                type="button"
                onClick={() => onSelectIp?.(row.ip)}
                className="w-full text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    {row.ip}
                  </span>
                  <span className="text-[var(--ink-muted)]">
                    {row.origin}{' '}
                    <span className="font-mono tabular-nums font-semibold text-[var(--ink)] ml-1">
                      {row.count}x
                    </span>
                  </span>
                </div>
                <div className="h-2.5 w-full bg-[var(--surface-muted)] rounded-[3px] overflow-hidden">
                  <div
                    className="h-full bg-[#c26b00] dark:bg-amber-500 rounded-[3px] transition-all duration-300"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
