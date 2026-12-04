import React, { useMemo } from 'react';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Bell,
  ShieldAlert,
  Play,
  Plus,
  Eye,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import type { FraudAlert, Transaction } from '../types/fraud';
import { formatDateTime, formatMoney } from '../utils/formatters';
import { RiskBadge, StatusBadge } from './Badges';

interface DashboardViewProps {
  transactions: Transaction[];
  alerts: FraudAlert[];
  onInspectTxn: (txn: Transaction) => void;
  onOpenSimulator: () => void;
  onNewTxn: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  transactions,
  alerts,
  onInspectTxn,
  onOpenSimulator,
  onNewTxn,
}) => {
  const kpis = useMemo(() => {
    const total = transactions.length;
    const approved = transactions.filter((t) => t.status === 'Aprobada').length;
    const suspicious = transactions.filter(
      (t) => t.riskLevel === 'Medio' || t.riskLevel === 'Alto'
    ).length;
    const retained = transactions.filter((t) => t.status === 'Retenida').length;
    const pendingAlerts = alerts.filter(
      (a) => a.status === 'Pendiente' || a.status === 'En investigación'
    ).length;
    const confirmedFraud = alerts.filter(
      (a) => a.status === 'Confirmado como fraude'
    ).length;
    return { total, approved, suspicious, retained, pendingAlerts, confirmedFraud };
  }, [transactions, alerts]);

  const charts = useMemo(() => {
    const daysOrder: { key: string; label: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const raw = d.toLocaleDateString('es-PE', { weekday: 'short' });
      daysOrder.push({ key, label: raw.charAt(0).toUpperCase() + raw.slice(1) });
    }

    const txnsByDay = daysOrder.map((d) => ({
      day: d.label,
      total: transactions.filter((t) => t.timestamp.slice(0, 10) === d.key).length,
    }));

    const legitVsSuspicious = daysOrder.map((d) => {
      const dayTxns = transactions.filter((t) => t.timestamp.slice(0, 10) === d.key);
      return {
        day: d.label,
        Legítimas: dayTxns.filter((t) => t.riskLevel === 'Bajo').length,
        Sospechosas: dayTxns.filter((t) => t.riskLevel !== 'Bajo').length,
      };
    });

    const riskDist = [
      {
        name: 'Riesgo Bajo',
        value: transactions.filter((t) => t.riskLevel === 'Bajo').length,
        color: '#10B981',
      },
      {
        name: 'Riesgo Medio',
        value: transactions.filter((t) => t.riskLevel === 'Medio').length,
        color: '#F59E0B',
      },
      {
        name: 'Riesgo Alto',
        value: transactions.filter((t) => t.riskLevel === 'Alto').length,
        color: '#F43F5E',
      },
    ];

    const anomalyMap: Record<string, number> = {};
    transactions.forEach((t) => {
      const type = t.evaluation?.anomalyType || 'Comportamiento normal';
      if (type !== 'Comportamiento normal') {
        anomalyMap[type] = (anomalyMap[type] || 0) + 1;
      }
    });
    const anomalyTypes = Object.entries(anomalyMap).map(([name, cantidad]) => ({
      name,
      cantidad,
    }));

    const alertsTrend = daysOrder.map((d) => ({
      day: d.label,
      alertas: alerts.filter((a) => a.timestamp.slice(0, 10) === d.key).length,
    }));

    return { txnsByDay, legitVsSuspicious, riskDist, anomalyTypes, alertsTrend };
  }, [transactions, alerts]);

  const kpiCards = [
    {
      label: 'Transacciones analizadas',
      value: kpis.total,
      meta: 'Total evaluado',
      icon: Activity,
      tone: 'text-yape-700 bg-yape-50',
    },
    {
      label: 'Aprobadas',
      value: kpis.approved,
      meta: 'Riesgo bajo (0–29)',
      icon: CheckCircle2,
      tone: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Sospechosas',
      value: kpis.suspicious,
      meta: 'Riesgo medio y alto',
      icon: AlertTriangle,
      tone: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Retenidas',
      value: kpis.retained,
      meta: 'Bloqueo preventivo',
      icon: Lock,
      tone: 'text-rose-700 bg-rose-50',
    },
    {
      label: 'Alertas pendientes',
      value: kpis.pendingAlerts,
      meta: 'En revisión activa',
      icon: Bell,
      tone: 'text-yape-700 bg-yape-50',
    },
    {
      label: 'Fraudes confirmados',
      value: kpis.confirmedFraud,
      meta: 'Validados por equipo',
      icon: ShieldAlert,
      tone: 'text-slate-700 bg-slate-100',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Encabezado operativo principal */}
      <div className="bg-gradient-to-r from-yape-800 via-yape-700 to-yape-600 rounded-xl p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="max-w-2xl">
          <div className="text-xs text-yape-200 font-medium">
            Flujo end-to-end · Monitoreo predictivo en tiempo casi real
          </div>
          <h2 className="text-xl font-bold mt-1 text-balance">
            Centro de Control Antifraude Yape Guard
          </h2>
          <p className="text-xs sm:text-sm text-yape-100 mt-1.5 leading-relaxed">
            Transacción → Evaluación híbrida → Puntaje de riesgo → Decisión operativa → Generación de alerta → Gestión en CRM → Auditoría.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenSimulator}
            className="px-4 py-2.5 bg-yapeteal-500 hover:bg-yapeteal-400 text-slate-950 font-bold text-xs rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Simulación en vivo</span>
          </button>
          <button
            onClick={onNewTxn}
            className="px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs rounded-lg border border-white/25 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Evaluar operación</span>
          </button>
        </div>
      </div>

      {/* 6 Tarjetas KPI */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiCards.map((card, i) => {
          const CardIcon = card.icon;
          return (
            <div
              key={i}
              className="bg-white rounded-xl p-4 border border-slate-200 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 leading-snug">
                  {card.label}
                </span>
                <span className={`p-1.5 rounded-lg shrink-0 ${card.tone}`}>
                  <CardIcon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {card.value}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{card.meta}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Gráficos 1, 2 y 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">1. Transacciones por día</h3>
            <p className="text-xs text-slate-500 mt-0.5">Volumen operativo últimos 7 días</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.txnsByDay} margin={{ top: 5, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }} />
                <Bar dataKey="total" name="Transacciones" fill="#742284" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">2. Legítimas frente a sospechosas</h3>
            <p className="text-xs text-slate-500 mt-0.5">Comparativa diaria de riesgo detectado</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.legitVsSuspicious} margin={{ top: 5, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Legítimas" stackId="a" fill="#00BFA5" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Sospechosas" stackId="a" fill="#F43F5E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">3. Niveles de riesgo</h3>
            <p className="text-xs text-slate-500 mt-0.5">Proporción Bajo, Medio y Alto</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.riskDist}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                >
                  {charts.riskDist.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Gráficos 4 y 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">4. Tipos de anomalías detectadas</h3>
            <p className="text-xs text-slate-500 mt-0.5">Categorías identificadas por el motor híbrido</p>
          </div>
          <div className="h-52">
            {charts.anomalyTypes.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.anomalyTypes} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }} />
                  <Bar dataKey="cantidad" name="Ocurrencias" fill="#933EC5" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No se han registrado anomalías aún.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">5. Evolución de alertas durante la semana</h3>
            <p className="text-xs text-slate-500 mt-0.5">Tendencia diaria de alertas generadas</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.alertsTrend} margin={{ top: 5, right: 12, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="alertAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#742284" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#742284" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }} />
                <Area
                  type="monotone"
                  dataKey="alertas"
                  name="Alertas"
                  stroke="#742284"
                  strokeWidth={2.5}
                  fill="url(#alertAreaFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Últimas actividades */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Últimas actividades</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Operaciones recientes evaluadas por el motor predictivo
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Fecha y hora</th>
                <th className="px-4 py-3">Código de transacción</th>
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3 text-right">Monto</th>
                <th className="px-4 py-3">Nivel de riesgo</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.slice(0, 8).map((t) => (
                <tr key={t.id} className="hover:bg-yape-50/40 transition-colors">
                  <td className="px-4 py-3 text-slate-600 font-mono tabular-nums whitespace-nowrap">
                    {formatDateTime(t.timestamp)}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-yape-700 whitespace-nowrap">
                    {t.id}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap">
                    {t.userId}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatMoney(t.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <RiskBadge level={t.riskLevel} score={t.score} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => onInspectTxn(t)}
                      className="inline-flex items-center gap-1 text-yape-700 hover:text-yape-800 font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspeccionar</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
