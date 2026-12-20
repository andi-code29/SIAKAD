import {
  AttackType,
  AuditMetrics,
  BlockedIpRecord,
  CobitControlRow,
  CobitStatus,
  IpOrigin,
  SecurityEvent,
  SeverityLevel,
  TrafficScenario,
} from '../types/audit';

// RFC 5737 documentation IP pools for safe educational simulation
const CAMPUS_IPS = [
  '10.14.2.18',
  '10.14.5.42',
  '10.14.8.101',
  '10.14.12.7',
  '10.14.15.89',
  '10.14.21.134',
  '10.14.30.65',
  '10.14.44.19',
];

const EXTERNAL_IPS: { ip: string; origin: Exclude<IpOrigin, 'Lokal Kampus'> }[] = [
  { ip: '192.0.2.9', origin: 'Luar Negeri' },
  { ip: '192.0.2.88', origin: 'VPN Publik' },
  { ip: '192.0.2.142', origin: 'VPN Publik' },
  { ip: '198.51.100.89', origin: 'VPN Publik' },
  { ip: '198.51.100.101', origin: 'VPN Publik' },
  { ip: '198.51.100.153', origin: 'VPN Publik' },
  { ip: '198.51.100.170', origin: 'VPN Publik' },
  { ip: '203.0.113.79', origin: 'Luar Negeri' },
  { ip: '203.0.113.191', origin: 'Luar Negeri' },
  { ip: '203.0.113.234', origin: 'Luar Negeri' },
];

const NORMAL_ENDPOINTS = [
  '/krs/pengisian',
  '/khs/semester',
  '/jadwal/kuliah',
  '/profil/mahasiswa',
  '/absensi/rekap',
  '/pembayaran/ukt',
];

const LOGIN_ENDPOINTS = ['/auth/login', '/api/v1/sso/token', '/dosen/auth'];

const DATA_ENDPOINTS = [
  '/api/v1/transkrip/export',
  '/admin/backup/mahasiswa',
  '/api/v1/nilai/unduh-massal',
  '/dokumen/arsip-ijazah',
];

const DDOS_ENDPOINTS = ['/', '/auth/login', '/krs/submit', '/api/v1/jadwal'];

export const SCENARIO_OPTIONS: {
  value: TrafficScenario;
  label: string;
  description: string;
}[] = [
  {
    value: 'campuran',
    label: 'Campuran (normal + serangan)',
    description: 'Mensimulasikan trafik harian SIAKAD dengan lonjakan serangan acak.',
  },
  {
    value: 'normal',
    label: 'Lalu lintas normal',
    description: 'Hanya aktivitas akademik rutin dari jaringan internal kampus.',
  },
  {
    value: 'ddos',
    label: 'Serangan DDoS / Flooding',
    description: 'Lonjakan request per menit tinggi menuju endpoint utama KRS & login.',
  },
  {
    value: 'bruteforce',
    label: 'Brute Force Login',
    description: 'Percobaan autentikasi gagal berulang dari IP eksternal & VPN publik.',
  },
  {
    value: 'exfiltration',
    label: 'Eksfiltrasi Data',
    description: 'Volume unduhan transkrip dan backup database akademik tidak wajar.',
  },
];

export const COBIT_DEFINITIONS = [
  {
    code: 'DSS05.01',
    practice: 'Proteksi malware & lalu lintas berbahaya',
    indicator: 'Deteksi pola DDoS / flooding dan lonjakan permintaan tidak wajar',
    thresholdNote: 'Aktif saat req/mnt >= 150 atau klasifikasi DDoS / Flooding',
  },
  {
    code: 'DSS05.02',
    practice: 'Keamanan jaringan & konektivitas',
    indicator: 'Koneksi anomali dari IP luar negeri atau VPN publik tak dikenal',
    thresholdNote: 'Aktif saat anomali berasal dari IP non-lokal kampus',
  },
  {
    code: 'DSS05.04',
    practice: 'Identitas & akses logis',
    indicator: 'Percobaan gagal login berulang pada portal SIAKAD / SSO',
    thresholdNote: 'Aktif saat gagal login >= 6 kali dalam satu siklus pantau',
  },
  {
    code: 'DSS05.06',
    practice: 'Perlindungan data & dokumen sensitif',
    indicator: 'Unduhan volume besar pada transkrip, nilai, atau cadangan data',
    thresholdNote: 'Aktif saat volume unduhan >= 80 MB per event',
  },
  {
    code: 'DSS05.07',
    practice: 'Pemantauan kerentanan & insiden keamanan',
    indicator: 'Agregasi seluruh insiden terdeteksi dan respons otomatis firewall',
    thresholdNote: 'Aktif untuk setiap event anomali yang tercatat oleh mesin aturan',
  },
] as const;

export const ATTACK_COLORS: Record<Exclude<AttackType, 'Normal'>, string> = {
  'DDoS / Flooding': '#0f5c5e',
  'Brute Force Login': '#c26b00',
  'Eksfiltrasi Data': '#b91c1c',
  'Anomali Lain': '#475569',
};

export const SEVERITY_COLORS: Record<'Sedang' | 'Tinggi' | 'Kritis', string> = {
  Sedang: '#d97706',
  Tinggi: '#ea580c',
  Kritis: '#b91c1c',
};

let seqCounter = 1000;

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randFloat(min: number, max: number, decimals = 2): number {
  return Number((Math.random() * (max - min) + min).toFixed(decimals));
}

export function formatTimeWib(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${h}.${m}.${s}`;
}

export function formatNumberId(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value);
}

interface RawTrafficSample {
  sourceIp: string;
  origin: IpOrigin;
  endpoint: string;
  reqPerMin: number;
  failedLogins: number;
  volumeMb: number;
}

function createSample(scenario: TrafficScenario): RawTrafficSample {
  let mode: 'normal' | 'ddos' | 'bruteforce' | 'exfiltration' | 'other' = 'normal';

  if (scenario === 'normal') {
    mode = 'normal';
  } else if (scenario === 'ddos') {
    mode = Math.random() < 0.72 ? 'ddos' : 'normal';
  } else if (scenario === 'bruteforce') {
    mode = Math.random() < 0.68 ? 'bruteforce' : 'normal';
  } else if (scenario === 'exfiltration') {
    mode = Math.random() < 0.62 ? 'exfiltration' : 'normal';
  } else {
    const roll = Math.random();
    if (roll < 0.78) mode = 'normal';
    else if (roll < 0.87) mode = 'ddos';
    else if (roll < 0.93) mode = 'bruteforce';
    else if (roll < 0.98) mode = 'exfiltration';
    else mode = 'other';
  }

  if (mode === 'normal') {
    const useExternal = Math.random() < 0.25;
    if (useExternal) {
      const ext = pick(EXTERNAL_IPS);
      return {
        sourceIp: ext.ip,
        origin: ext.origin,
        endpoint: pick(NORMAL_ENDPOINTS),
        reqPerMin: randInt(8, 46),
        failedLogins: Math.random() < 0.14 ? 1 : 0,
        volumeMb: randFloat(0.4, 8.5),
      };
    }
    return {
      sourceIp: pick(CAMPUS_IPS),
      origin: 'Lokal Kampus',
      endpoint: pick(NORMAL_ENDPOINTS),
      reqPerMin: randInt(10, 58),
      failedLogins: Math.random() < 0.08 ? 1 : 0,
      volumeMb: randFloat(0.3, 6.2),
    };
  }

  if (mode === 'ddos') {
    const ext = pick(EXTERNAL_IPS);
    return {
      sourceIp: ext.ip,
      origin: ext.origin,
      endpoint: pick(DDOS_ENDPOINTS),
      reqPerMin: randInt(165, 295),
      failedLogins: Math.random() < 0.25 ? randInt(0, 3) : 0,
      volumeMb: randFloat(4.2, 16.8),
    };
  }

  if (mode === 'bruteforce') {
    const ext = pick(EXTERNAL_IPS);
    return {
      sourceIp: ext.ip,
      origin: ext.origin,
      endpoint: pick(LOGIN_ENDPOINTS),
      reqPerMin: randInt(32, 68),
      failedLogins: randInt(7, 19),
      volumeMb: randFloat(0.6, 2.8),
    };
  }

  if (mode === 'exfiltration') {
    const ext = pick(EXTERNAL_IPS);
    return {
      sourceIp: ext.ip,
      origin: ext.origin,
      endpoint: pick(DATA_ENDPOINTS),
      reqPerMin: randInt(60, 125),
      failedLogins: Math.random() < 0.35 ? randInt(0, 2) : 0,
      volumeMb: randFloat(88, 224),
    };
  }

  // Anomali Lain (kombinasi sedang)
  const ext = pick(EXTERNAL_IPS);
  return {
    sourceIp: ext.ip,
    origin: ext.origin,
    endpoint: pick([...NORMAL_ENDPOINTS, ...LOGIN_ENDPOINTS]),
    reqPerMin: randInt(95, 138),
    failedLogins: randInt(3, 5),
    volumeMb: randFloat(24, 58),
  };
}

export function evaluateTrafficSample(
  sample: RawTrafficSample,
  blockedIpSet: Set<string>,
  nowDate: Date = new Date()
): SecurityEvent {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const triggeredRules: string[] = [];
  const cobitSet = new Set<string>();

  let score = 0;

  // Rule 1: Request rate
  if (sample.reqPerMin >= 200) {
    score += 62;
    triggeredRules.push(`Lonjakan ekstrem ${sample.reqPerMin} req/mnt (ambang >= 200)`);
  } else if (sample.reqPerMin >= 150) {
    score += 46;
    triggeredRules.push(`Trafik tinggi ${sample.reqPerMin} req/mnt (ambang >= 150)`);
  } else if (sample.reqPerMin >= 90) {
    score += 24;
    triggeredRules.push(`Trafik di atas normal ${sample.reqPerMin} req/mnt`);
  }

  // Rule 2: Failed logins
  if (sample.failedLogins >= 10) {
    score += 68;
    triggeredRules.push(`Gagal login masif ${sample.failedLogins}x (indikasi brute force)`);
  } else if (sample.failedLogins >= 6) {
    score += 48;
    triggeredRules.push(`Gagal login berulang ${sample.failedLogins}x (ambang >= 6)`);
  } else if (sample.failedLogins >= 3) {
    score += 22;
    triggeredRules.push(`Gagal login meningkat ${sample.failedLogins}x`);
  }

  // Rule 3: Download volume
  if (sample.volumeMb >= 140) {
    score += 64;
    triggeredRules.push(`Unduhan sangat besar ${sample.volumeMb} MB (indikasi eksfiltrasi)`);
  } else if (sample.volumeMb >= 80) {
    score += 44;
    triggeredRules.push(`Volume unduhan tidak wajar ${sample.volumeMb} MB (ambang >= 80 MB)`);
  } else if (sample.volumeMb >= 25) {
    score += 18;
    triggeredRules.push(`Volume unduhan meningkat ${sample.volumeMb} MB`);
  }

  // Rule 4: IP origin risk multiplier
  if (sample.origin === 'Luar Negeri') {
    score += 20;
    if (score >= 40) triggeredRules.push('Asal IP teridentifikasi dari Luar Negeri');
  } else if (sample.origin === 'VPN Publik') {
    score += 16;
    if (score >= 40) triggeredRules.push('Asal IP berasal dari VPN Publik');
  }

  const riskScore = Math.min(100, Math.round(score));
  const isAnomaly = riskScore >= 45;

  let attackType: AttackType = 'Normal';
  if (isAnomaly) {
    if (sample.failedLogins >= 6) {
      attackType = 'Brute Force Login';
    } else if (sample.volumeMb >= 80) {
      attackType = 'Eksfiltrasi Data';
    } else if (sample.reqPerMin >= 150) {
      attackType = 'DDoS / Flooding';
    } else {
      attackType = 'Anomali Lain';
    }
  }

  let severity: SeverityLevel = 'Aman';
  if (riskScore >= 85) severity = 'Kritis';
  else if (riskScore >= 65) severity = 'Tinggi';
  else if (riskScore >= 45) severity = 'Sedang';

  const wasAlreadyBlocked = blockedIpSet.has(sample.sourceIp);
  let autoAction = 'Diizinkan (trafik normal)';

  if (wasAlreadyBlocked) {
    autoAction = 'Ditolak firewall (IP sudah diblokir)';
  } else if (isAnomaly) {
    if (attackType === 'Brute Force Login' && (severity === 'Tinggi' || severity === 'Kritis')) {
      autoAction = 'Kunci akun + blokir IP';
    } else if (
      attackType === 'Eksfiltrasi Data' &&
      (severity === 'Tinggi' || severity === 'Kritis')
    ) {
      autoAction = 'Putus sesi + blokir IP';
    } else if (severity === 'Tinggi' || severity === 'Kritis') {
      autoAction = 'Blokir IP di firewall';
    } else {
      autoAction = 'Pantau ketat & catat audit';
    }
  }

  if (isAnomaly) {
    cobitSet.add('DSS05.07');
    if (sample.origin !== 'Lokal Kampus') cobitSet.add('DSS05.02');
    if (attackType === 'DDoS / Flooding' || sample.reqPerMin >= 150) cobitSet.add('DSS05.01');
    if (attackType === 'Brute Force Login' || sample.failedLogins >= 6) cobitSet.add('DSS05.04');
    if (attackType === 'Eksfiltrasi Data' || sample.volumeMb >= 80) cobitSet.add('DSS05.06');
  }

  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const detectionMs = Math.max(0.12, Number((end - start + Math.random() * 0.35).toFixed(2)));

  seqCounter += 1;
  const formatted = formatTimeWib(nowDate);

  return {
    id: `EVT-${seqCounter}`,
    timestamp: formatted,
    timeLabel: formatted,
    isoTime: nowDate.toISOString(),
    sourceIp: sample.sourceIp,
    origin: sample.origin,
    endpoint: sample.endpoint,
    reqPerMin: sample.reqPerMin,
    failedLogins: sample.failedLogins,
    volumeMb: sample.volumeMb,
    riskScore,
    isAnomaly,
    attackType,
    severity,
    autoAction,
    wasAlreadyBlocked,
    detectionMs,
    triggeredRules,
    cobitCodes: Array.from(cobitSet),
  };
}

export function generateNextEvent(
  scenario: TrafficScenario,
  blockedIpSet: Set<string>,
  nowDate: Date = new Date()
): SecurityEvent {
  const sample = createSample(scenario);
  return evaluateTrafficSample(sample, blockedIpSet, nowDate);
}

export function seedInitialSession(): {
  events: SecurityEvent[];
  blockedIps: Record<string, BlockedIpRecord>;
} {
  const events: SecurityEvent[] = [];
  const blockedIps: Record<string, BlockedIpRecord> = {};
  const blockedSet = new Set<string>();
  const now = Date.now();

  // Generate 48 realistic events spanning the last ~96 seconds so charts are lively on load
  const count = 48;
  for (let i = count; i >= 1; i -= 1) {
    const t = new Date(now - i * 2000);
    // Guarantee realistic variety of attacks matching typical SIAKAD audit demo
    let scenario: TrafficScenario = 'normal';
    if (i === 40 || i === 29 || i === 18 || i === 7) scenario = 'ddos';
    else if (i === 34 || i === 22 || i === 11) scenario = 'exfiltration';
    else if (i === 25 || i === 13 || i === 4) scenario = 'bruteforce';
    else if (i % 15 === 0) scenario = 'campuran';

    const sample =
      scenario === 'normal' || scenario === 'campuran'
        ? createSample(scenario)
        : createForcedAttackSample(scenario);

    const evt = evaluateTrafficSample(sample, blockedSet, t);
    events.push(evt);

    if (evt.isAnomaly && (evt.severity === 'Tinggi' || evt.severity === 'Kritis')) {
      registerBlockedIp(blockedIps, blockedSet, evt);
    }
  }

  return { events, blockedIps };
}

function createForcedAttackSample(
  scenario: Exclude<TrafficScenario, 'campuran' | 'normal'>
): RawTrafficSample {
  if (scenario === 'ddos') {
    const ext = pick(EXTERNAL_IPS);
    return {
      sourceIp: ext.ip,
      origin: ext.origin,
      endpoint: pick(DDOS_ENDPOINTS),
      reqPerMin: randInt(195, 285),
      failedLogins: 0,
      volumeMb: randFloat(6.1, 12.4),
    };
  }
  if (scenario === 'bruteforce') {
    const ext = pick(EXTERNAL_IPS);
    return {
      sourceIp: ext.ip,
      origin: ext.origin,
      endpoint: pick(LOGIN_ENDPOINTS),
      reqPerMin: randInt(36, 54),
      failedLogins: randInt(11, 17),
      volumeMb: randFloat(0.9, 2.4),
    };
  }
  const ext = pick(EXTERNAL_IPS);
  return {
    sourceIp: ext.ip,
    origin: ext.origin,
    endpoint: pick(DATA_ENDPOINTS),
    reqPerMin: randInt(68, 118),
    failedLogins: Math.random() < 0.4 ? 1 : 0,
    volumeMb: randFloat(102, 205),
  };
}

export function registerBlockedIp(
  blockedMap: Record<string, BlockedIpRecord>,
  blockedSet: Set<string>,
  evt: SecurityEvent
): void {
  const existing = blockedMap[evt.sourceIp];
  if (existing) {
    blockedMap[evt.sourceIp] = {
      ...existing,
      lastSeenAt: evt.timestamp,
      hits: existing.hits + 1,
      maxRisk: Math.max(existing.maxRisk, evt.riskScore),
    };
  } else {
    blockedSet.add(evt.sourceIp);
    blockedMap[evt.sourceIp] = {
      ip: evt.sourceIp,
      origin: evt.origin,
      firstBlockedAt: evt.timestamp,
      lastSeenAt: evt.timestamp,
      hits: 1,
      primaryThreat: evt.attackType,
      maxRisk: evt.riskScore,
      reason: evt.triggeredRules[0] ?? 'Terdeteksi melebihi ambang risiko Tinggi/Kritis',
    };
  }
}

export function computeAuditMetrics(
  events: SecurityEvent[],
  blockedIps: Record<string, BlockedIpRecord>
): AuditMetrics {
  const totalEvents = events.length;
  let totalRequests = 0;
  let anomalyCount = 0;
  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let detectionSum = 0;

  const attackCounts: Record<Exclude<AttackType, 'Normal'>, number> = {
    'DDoS / Flooding': 0,
    'Brute Force Login': 0,
    'Eksfiltrasi Data': 0,
    'Anomali Lain': 0,
  };

  const ipMap = new Map<string, { count: number; origin: IpOrigin }>();
  const cobitCounts: Record<string, { total: number; critical: number }> = {};

  for (const def of COBIT_DEFINITIONS) {
    cobitCounts[def.code] = { total: 0, critical: 0 };
  }

  for (const evt of events) {
    totalRequests += evt.reqPerMin;
    detectionSum += evt.detectionMs;

    if (evt.isAnomaly) {
      anomalyCount += 1;
      if (evt.severity === 'Kritis') criticalCount += 1;
      else if (evt.severity === 'Tinggi') highCount += 1;
      else if (evt.severity === 'Sedang') mediumCount += 1;

      if (evt.attackType !== 'Normal') {
        attackCounts[evt.attackType] += 1;
      }

      const prevIp = ipMap.get(evt.sourceIp);
      ipMap.set(evt.sourceIp, {
        count: (prevIp?.count ?? 0) + 1,
        origin: evt.origin,
      });

      for (const code of evt.cobitCodes) {
        if (cobitCounts[code]) {
          cobitCounts[code].total += 1;
          if (evt.severity === 'Kritis') cobitCounts[code].critical += 1;
        }
      }
    }
  }

  const blockedIpCount = Object.keys(blockedIps).length;
  const anomalyRate = totalEvents > 0 ? (anomalyCount / totalEvents) * 100 : 0;
  const avgDetectionMs = totalEvents > 0 ? detectionSum / totalEvents : 0;

  // Recent risk pressure influences live security posture score
  const recentWindow = events.slice(-15);
  const recentAnomalies = recentWindow.filter((e) => e.isAnomaly);
  const recentCritical = recentAnomalies.filter((e) => e.severity === 'Kritis').length;
  const recentHigh = recentAnomalies.filter((e) => e.severity === 'Tinggi').length;

  let penalty = recentCritical * 8 + recentHigh * 4 + recentAnomalies.length * 1.5;
  if (totalEvents === 0) penalty = 0;
  // Blocked IPs demonstrate active control response mitigating posture drop
  const mitigationBonus = Math.min(18, blockedIpCount * 2.2);
  const securityScore = Math.max(
    18,
    Math.min(100, Math.round(100 - penalty + (recentAnomalies.length > 0 ? mitigationBonus : 0)))
  );

  const lastRiskScore = events.length > 0 ? events[events.length - 1].riskScore : 0;

  const attackDistribution = (Object.keys(attackCounts) as Exclude<AttackType, 'Normal'>[])
    .map((name) => ({
      name,
      value: attackCounts[name],
      color: ATTACK_COLORS[name],
    }))
    .filter((d) => d.value > 0);

  let dominantAttack: AttackType | 'Tidak Ada' = 'Tidak Ada';
  let dominantAttackCount = 0;
  for (const item of attackDistribution) {
    if (item.value > dominantAttackCount) {
      dominantAttackCount = item.value;
      dominantAttack = item.name;
    }
  }

  const topAttackers = Array.from(ipMap.entries())
    .map(([ip, data]) => ({ ip, count: data.count, origin: data.origin }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topAttackerIp = topAttackers[0]?.ip ?? null;
  const topAttackerCount = topAttackers[0]?.count ?? 0;

  const severityDistribution: AuditMetrics['severityDistribution'] = [
    { name: 'Sedang', value: mediumCount, color: SEVERITY_COLORS.Sedang },
    { name: 'Tinggi', value: highCount, color: SEVERITY_COLORS.Tinggi },
    { name: 'Kritis', value: criticalCount, color: SEVERITY_COLORS.Kritis },
  ];

  const cobitControls: CobitControlRow[] = COBIT_DEFINITIONS.map((def) => {
    const counts = cobitCounts[def.code];
    let status: CobitStatus = 'Aman';
    if (counts.critical > 0 || counts.total >= 5) status = 'Kritis';
    else if (counts.total > 0) status = 'Waspada';
    return {
      code: def.code,
      practice: def.practice,
      indicator: def.indicator,
      thresholdNote: def.thresholdNote,
      eventCount: counts.total,
      criticalCount: counts.critical,
      status,
    };
  });

  let systemStatus: AuditMetrics['systemStatus'] = 'SISTEM AMAN';
  if (securityScore < 55 || recentCritical >= 3) systemStatus = 'TERANCAM';
  else if (securityScore < 82 || recentAnomalies.length >= 2) systemStatus = 'WASPADA';

  return {
    totalRequests,
    totalEvents,
    anomalyCount,
    anomalyRate,
    blockedIpCount,
    criticalCount,
    highCount,
    mediumCount,
    avgDetectionMs,
    securityScore,
    lastRiskScore,
    dominantAttack,
    dominantAttackCount,
    topAttackerIp,
    topAttackerCount,
    systemStatus,
    attackDistribution,
    severityDistribution,
    topAttackers,
    cobitControls,
  };
}

export function buildAuditRecommendation(metrics: AuditMetrics): string {
  if (metrics.anomalyCount === 0) {
    return 'Lalu lintas SIAKAD dalam kondisi stabil. Pertahankan pemantauan rutin mingguan dan audit log akses secara berkala.';
  }
  switch (metrics.dominantAttack) {
    case 'DDoS / Flooding':
      return 'Aktifkan rate limiting dan proteksi DDoS pada gateway jaringan SIAKAD; tinjau log insiden mingguan dan uji ulang kontrol setelah perbaikan.';
    case 'Brute Force Login':
      return 'Terapkan autentikasi multi-faktor (MFA), kebijakan lockout akun sementara, serta CAPTCHA pada endpoint login portal akademik dan SSO.';
    case 'Eksfiltrasi Data':
      return 'Perketat pembatasan hak akses (least privilege), enkripsi data transkrip, serta aktifkan alert DLR untuk unduhan massal dari luar kampus.';
    default:
      return 'Audit pola anomali gabungan pada firewall aplikasi (WAF), perbarui aturan ambang deteksi, dan verifikasi whitelist IP VPN resmi kampus.';
  }
}

export function exportEventsToCsv(events: SecurityEvent[]): void {
  const headers = [
    'ID Event',
    'Waktu',
    'IP Sumber',
    'Asal Jaringan',
    'Endpoint',
    'Req per Menit',
    'Gagal Login',
    'Volume (MB)',
    'Skor Risiko',
    'Jenis Serangan',
    'Tingkat Keparahan',
    'Tindakan Otomatis',
    'Kode COBIT DSS05',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = events.map((e) =>
    [
      e.id,
      e.timestamp,
      e.sourceIp,
      e.origin,
      e.endpoint,
      e.reqPerMin,
      e.failedLogins,
      e.volumeMb,
      e.riskScore,
      e.attackType,
      e.severity,
      e.autoAction,
      e.cobitCodes.join('; '),
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `siakad-audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
