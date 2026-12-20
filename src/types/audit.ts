export type TrafficScenario =
  | 'campuran'
  | 'normal'
  | 'ddos'
  | 'bruteforce'
  | 'exfiltration';

export type IpOrigin = 'Lokal Kampus' | 'VPN Publik' | 'Luar Negeri';

export type AttackType =
  | 'Normal'
  | 'DDoS / Flooding'
  | 'Brute Force Login'
  | 'Eksfiltrasi Data'
  | 'Anomali Lain';

export type SeverityLevel = 'Aman' | 'Sedang' | 'Tinggi' | 'Kritis';

export type ActiveTab = 'ringkasan' | 'analitik' | 'log' | 'cobit';

export type CobitStatus = 'Aman' | 'Waspada' | 'Kritis';

export interface SecurityEvent {
  id: string;
  timestamp: string;
  timeLabel: string;
  isoTime: string;
  sourceIp: string;
  origin: IpOrigin;
  endpoint: string;
  reqPerMin: number;
  failedLogins: number;
  volumeMb: number;
  riskScore: number;
  isAnomaly: boolean;
  attackType: AttackType;
  severity: SeverityLevel;
  autoAction: string;
  wasAlreadyBlocked: boolean;
  detectionMs: number;
  triggeredRules: string[];
  cobitCodes: string[];
}

export interface BlockedIpRecord {
  ip: string;
  origin: IpOrigin;
  firstBlockedAt: string;
  lastSeenAt: string;
  hits: number;
  primaryThreat: AttackType;
  maxRisk: number;
  reason: string;
}

export interface CobitControlRow {
  code: string;
  practice: string;
  indicator: string;
  thresholdNote: string;
  eventCount: number;
  criticalCount: number;
  status: CobitStatus;
}

export interface AuditMetrics {
  totalRequests: number;
  totalEvents: number;
  anomalyCount: number;
  anomalyRate: number;
  blockedIpCount: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  avgDetectionMs: number;
  securityScore: number;
  lastRiskScore: number;
  dominantAttack: AttackType | 'Tidak Ada';
  dominantAttackCount: number;
  topAttackerIp: string | null;
  topAttackerCount: number;
  systemStatus: 'SISTEM AMAN' | 'WASPADA' | 'TERANCAM';
  attackDistribution: { name: Exclude<AttackType, 'Normal'>; value: number; color: string }[];
  severityDistribution: { name: 'Sedang' | 'Tinggi' | 'Kritis'; value: number; color: string }[];
  topAttackers: { ip: string; count: number; origin: IpOrigin }[];
  cobitControls: CobitControlRow[];
}
