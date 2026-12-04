export type RiskLevel = 'Bajo' | 'Medio' | 'Alto';

export type OperationType = 'Yapeo' | 'QR' | 'Pago';

export type TransactionStatus =
  | 'Aprobada'
  | 'Autenticación reforzada'
  | 'Retenida';

export type AlertStatus =
  | 'Pendiente'
  | 'En investigación'
  | 'Confirmado como fraude'
  | 'Operación legítima'
  | 'Cerrado';

export type AlertPriority = 'Baja' | 'Media' | 'Alta' | 'Crítica';

export type CaseStage =
  | 'Nuevos casos'
  | 'En investigación'
  | 'En revisión'
  | 'Resueltos'
  | 'Cerrados';

export interface EvaluationFactor {
  layer: 'Regla de negocio' | 'Detección de anomalías' | 'Modelo supervisado (simulado)';
  label: string;
  impact: number;
  detail: string;
}

export interface EvaluationResult {
  evalId: string;
  score: number;
  riskLevel: RiskLevel;
  recommendation: string;
  operationStatus: TransactionStatus;
  factors: EvaluationFactor[];
  explanation: string;
  anomalyType: string;
  mlProbabilitySim: number;
  engineVersion: string;
  simulatedLatencyMs: number;
  evaluatedAt: string;
}

export interface TransactionInput {
  userId: string;
  amount: number;
  type: OperationType;
  device: string;
  recentOps: number;
  behavior: string;
  location: string;
  timestamp?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  timestamp: string;
  amount: number;
  type: OperationType;
  device: string;
  recentOps: number;
  behavior: string;
  location: string;
  score: number;
  riskLevel: RiskLevel;
  status: TransactionStatus;
  evaluation: EvaluationResult;
}

export interface AlertHistoryEntry {
  date: string;
  detail: string;
}

export interface FraudAlert {
  id: string;
  txnId: string;
  userId: string;
  amount: number;
  score: number;
  reason: string;
  timestamp: string;
  priority: AlertPriority;
  status: AlertStatus;
  assignedTo: string;
  notes: string[];
  history: AlertHistoryEntry[];
}

export interface CaseFollowUpEntry {
  date: string;
  author: string;
  text: string;
}

export interface FraudCase {
  id: string;
  txnId: string;
  alertId: string;
  userId: string;
  reason: string;
  priority: 'Alta' | 'Media' | 'Baja';
  assignedTo: string;
  openedAt: string;
  stage: CaseStage;
  evidences: string[];
  followUp: CaseFollowUpEntry[];
  resolution: string;
  originType: 'Alerta preventiva' | 'Reclamo posterior';
}

export interface AuditLog {
  id: string;
  txnId: string;
  evalId: string;
  timestamp: string;
  score: number | string;
  engineVersion: string;
  action: string;
  userResponsible: string;
  changes: string;
  stateHistory: string[];
}

export interface AppDataState {
  transactions: Transaction[];
  alerts: FraudAlert[];
  cases: FraudCase[];
  auditLogs: AuditLog[];
}

export interface UserSession {
  email: string;
  name: string;
  role: string;
}
