import { CheckCircle2, AlertTriangle, ShieldAlert, Clock, SearchCheck, Lock } from 'lucide-react';
import type { AlertPriority, AlertStatus, RiskLevel, TransactionStatus } from '../types/fraud';

export function RiskBadge({ level, score }: { level: RiskLevel; score?: number }) {
  const styles: Record<RiskLevel, string> = {
    Bajo: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    Medio: 'text-amber-700 bg-amber-50 border-amber-200',
    Alto: 'text-rose-700 bg-rose-50 border-rose-200',
  };

  const Icon = level === 'Alto' ? ShieldAlert : level === 'Medio' ? AlertTriangle : CheckCircle2;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold border whitespace-nowrap tabular-nums ${styles[level]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{level}</span>
      {score !== undefined && <span className="font-mono text-[11px] opacity-85">({score})</span>}
    </span>
  );
}

export function StatusBadge({ status }: { status: TransactionStatus | AlertStatus }) {
  const styles: Record<string, string> = {
    Aprobada: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    'Autenticación reforzada': 'text-amber-800 bg-amber-50 border-amber-200',
    Retenida: 'text-rose-800 bg-rose-50 border-rose-200',
    Pendiente: 'text-amber-800 bg-amber-50 border-amber-200',
    'En investigación': 'text-yape-800 bg-yape-50 border-yape-200',
    'Confirmado como fraude': 'text-rose-800 bg-rose-50 border-rose-200',
    'Operación legítima': 'text-emerald-800 bg-emerald-50 border-emerald-200',
    Cerrado: 'text-slate-700 bg-slate-100 border-slate-200',
  };

  const getIcon = () => {
    if (status === 'Aprobada' || status === 'Operación legítima')
      return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />;
    if (status === 'Retenida' || status === 'Confirmado como fraude')
      return <Lock className="w-3.5 h-3.5 shrink-0" />;
    if (status === 'En investigación') return <SearchCheck className="w-3.5 h-3.5 shrink-0" />;
    return <Clock className="w-3.5 h-3.5 shrink-0" />;
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap ${
        styles[status] || 'text-slate-700 bg-slate-100 border-slate-200'
      }`}
    >
      {getIcon()}
      <span>{status}</span>
    </span>
  );
}

export function PriorityText({ priority }: { priority: AlertPriority | 'Alta' | 'Media' | 'Baja' }) {
  const colors: Record<string, string> = {
    Crítica: 'text-rose-700 font-bold',
    Alta: 'text-orange-700 font-bold',
    Media: 'text-amber-700 font-semibold',
    Baja: 'text-slate-600 font-medium',
  };
  return <span className={`text-xs whitespace-nowrap ${colors[priority] || 'text-slate-600'}`}>{priority}</span>;
}
