import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import type { AppDataState } from '../types/fraud';
import { formatDateTime } from '../utils/formatters';

interface ReportsViewProps {
  state: AppDataState;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ state }) => {
  const [period, setPeriod] = useState<'today' | '7d' | '30d' | 'all'>('all');

  const filteredTxns = useMemo(() => {
    const now = Date.now();
    const msMap: Record<string, number> = {
      today: 86400000,
      '7d': 7 * 86400000,
      '30d': 30 * 86400000,
    };
    if (period === 'all') return state.transactions;
    return state.transactions.filter(
      (t) => now - new Date(t.timestamp).getTime() <= msMap[period]
    );
  }, [state.transactions, period]);

  const metrics = useMemo(() => {
    const totalEval = filteredTxns.length;
    const suspicious = filteredTxns.filter((t) => t.riskLevel !== 'Bajo').length;
    const suspiciousPct =
      totalEval > 0 ? ((suspicious / totalEval) * 100).toFixed(1) : '0.0';
    const confirmedFraud = state.alerts.filter(
      (a) => a.status === 'Confirmado como fraude'
    ).length;
    const falsePositives = state.alerts.filter(
      (a) => a.status === 'Operación legítima'
    ).length;
    const pendingCases = state.cases.filter(
      (c) => c.stage !== 'Resueltos' && c.stage !== 'Cerrados'
    ).length;
    const resolvedCases = state.cases.filter(
      (c) => c.stage === 'Resueltos' || c.stage === 'Cerrados'
    ).length;
    return {
      totalEval,
      suspiciousPct,
      confirmedFraud,
      falsePositives,
      pendingCases,
      resolvedCases,
    };
  }, [filteredTxns, state.alerts, state.cases]);

  const riskBreakdown = [
    {
      name: 'Riesgo Bajo',
      value: filteredTxns.filter((t) => t.riskLevel === 'Bajo').length,
      color: '#10B981',
    },
    {
      name: 'Riesgo Medio',
      value: filteredTxns.filter((t) => t.riskLevel === 'Medio').length,
      color: '#F59E0B',
    },
    {
      name: 'Riesgo Alto',
      value: filteredTxns.filter((t) => t.riskLevel === 'Alto').length,
      color: '#F43F5E',
    },
  ];

  const opTypeData = [
    {
      name: 'Yapeo',
      operaciones: filteredTxns.filter((t) => t.type === 'Yapeo').length,
    },
    {
      name: 'QR',
      operaciones: filteredTxns.filter((t) => t.type === 'QR').length,
    },
    {
      name: 'Pago',
      operaciones: filteredTxns.filter((t) => t.type === 'Pago').length,
    },
  ];

  const exportExcelCSV = () => {
    const headers = [
      'ID Transaccion',
      'Usuario',
      'Fecha',
      'Monto (PEN)',
      'Tipo',
      'Dispositivo',
      'Puntaje',
      'Nivel Riesgo',
      'Estado',
    ];
    const rows = filteredTxns.map((t) => [
      t.id,
      t.userId,
      `"${formatDateTime(t.timestamp)}"`,
      t.amount.toFixed(2),
      t.type,
      `"${t.device}"`,
      t.score,
      t.riskLevel,
      t.status,
    ]);
    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `YapeGuard_Reporte_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Reportes e Indicadores Operativos
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Estadísticas consolidadas por periodo y exportación a Excel (CSV) o PDF
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(e) =>
              setPeriod(e.target.value as 'today' | '7d' | '30d' | 'all')
            }
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700"
          >
            <option value="today">Hoy (24 horas)</option>
            <option value="7d">Últimos 7 días</option>
            <option value="30d">Últimos 30 días</option>
            <option value="all">Todo el periodo</option>
          </select>

          <button
            onClick={exportExcelCSV}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Excel</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-yape-600 hover:bg-yape-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Exportar PDF</span>
          </button>
        </div>
      </div>

      {/* 6 métricas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 font-medium">Operaciones evaluadas</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-1.5">
            {metrics.totalEval}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 font-medium">% Sospechosas</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 mt-1.5">
            {metrics.suspiciousPct}%
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 font-medium">Fraudes confirmados</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-rose-600 mt-1.5">
            {metrics.confirmedFraud}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 font-medium">Falsos positivos</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1.5">
            {metrics.falsePositives}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 font-medium">Tiempo prom. atención</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-yape-700 mt-1.5">
            18 min
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 font-medium">Casos Pend. / Res.</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-1.5">
            {metrics.pendingCases} / {metrics.resolvedCases}
          </div>
        </div>
      </div>

      {/* Gráficos de tendencias */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            Distribución de riesgos en el periodo
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {riskBreakdown.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            Operaciones por tipo de transacción
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={opTypeData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Bar dataKey="operaciones" name="Cantidad" fill="#742284" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
