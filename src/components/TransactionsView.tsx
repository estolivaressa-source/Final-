import React, { useMemo, useState } from 'react';
import { Plus, FileWarning, RotateCcw, Eye } from 'lucide-react';
import type { Transaction } from '../types/fraud';
import { formatDateTime, formatMoney } from '../utils/formatters';
import { RiskBadge, StatusBadge } from './Badges';

interface TransactionsViewProps {
  transactions: Transaction[];
  onNewTxn: () => void;
  onInspectTxn: (txn: Transaction) => void;
  onOpenPostClaim: () => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  onNewTxn,
  onInspectTxn,
  onOpenPostClaim,
}) => {
  const [filters, setFilters] = useState({
    date: '',
    minAmount: '',
    maxAmount: '',
    userId: '',
    type: 'Todos',
    risk: 'Todos',
    status: 'Todos',
  });

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filters.date && !t.timestamp.startsWith(filters.date)) return false;
      if (filters.minAmount && t.amount < Number(filters.minAmount)) return false;
      if (filters.maxAmount && t.amount > Number(filters.maxAmount)) return false;
      if (
        filters.userId &&
        !t.userId.toLowerCase().includes(filters.userId.toLowerCase()) &&
        !t.id.toLowerCase().includes(filters.userId.toLowerCase())
      ) {
        return false;
      }
      if (filters.type !== 'Todos' && t.type !== filters.type) return false;
      if (filters.risk !== 'Todos' && t.riskLevel !== filters.risk) return false;
      if (filters.status !== 'Todos' && t.status !== filters.status) return false;
      return true;
    });
  }, [transactions, filters]);

  const resetFilters = () =>
    setFilters({
      date: '',
      minAmount: '',
      maxAmount: '',
      userId: '',
      type: 'Todos',
      risk: 'Todos',
      status: 'Todos',
    });

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="bg-white rounded-xl p-5 border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Análisis de Transacciones
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Consulta completa con filtros por fecha, monto, usuario, operación, riesgo y estado
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onOpenPostClaim}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileWarning className="w-4 h-4" />
              <span>Registrar reclamo posterior</span>
            </button>
            <button
              onClick={onNewTxn}
              className="px-4 py-2 bg-yape-600 hover:bg-yape-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva transacción de prueba</span>
            </button>
          </div>
        </div>

        {/* Barra de filtros */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 pt-4 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Fecha</label>
            <input
              type="date"
              value={filters.date}
              onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Monto mín (S/)</label>
            <input
              type="number"
              placeholder="0"
              value={filters.minAmount}
              onChange={(e) => setFilters({ ...filters, minAmount: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Monto máx (S/)</label>
            <input
              type="number"
              placeholder="5000"
              value={filters.maxAmount}
              onChange={(e) => setFilters({ ...filters, maxAmount: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Usuario o ID</label>
            <input
              type="text"
              placeholder="USR-7821"
              value={filters.userId}
              onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Tipo operación</label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-500"
            >
              <option value="Todos">Todos</option>
              <option value="Yapeo">Yapeo</option>
              <option value="QR">QR</option>
              <option value="Pago">Pago</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Nivel de riesgo</label>
            <select
              value={filters.risk}
              onChange={(e) => setFilters({ ...filters, risk: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-500"
            >
              <option value="Todos">Todos</option>
              <option value="Bajo">Bajo</option>
              <option value="Medio">Medio</option>
              <option value="Alto">Alto</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Estado</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-500"
            >
              <option value="Todos">Todos</option>
              <option value="Aprobada">Aprobada</option>
              <option value="Autenticación reforzada">Autenticación reforzada</option>
              <option value="Retenida">Retenida</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          <span className="tabular-nums">
            Mostrando <strong className="text-slate-800">{filtered.length}</strong> de {transactions.length} transacciones
          </span>
          <button
            onClick={resetFilters}
            className="text-yape-700 hover:text-yape-800 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpiar filtros</span>
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-yape-700 text-white font-semibold">
              <tr>
                <th className="px-3.5 py-3 whitespace-nowrap">ID Transacción</th>
                <th className="px-3.5 py-3 whitespace-nowrap">Usuario Seudon.</th>
                <th className="px-3.5 py-3 whitespace-nowrap">Fecha y Hora</th>
                <th className="px-3.5 py-3 text-right whitespace-nowrap">Monto</th>
                <th className="px-3.5 py-3 whitespace-nowrap">Operación</th>
                <th className="px-3.5 py-3 whitespace-nowrap">Dispositivo</th>
                <th className="px-3.5 py-3 text-center whitespace-nowrap">Frecuencia</th>
                <th className="px-3.5 py-3 text-right whitespace-nowrap">Puntaje</th>
                <th className="px-3.5 py-3 whitespace-nowrap">Nivel Riesgo</th>
                <th className="px-3.5 py-3 whitespace-nowrap">Estado</th>
                <th className="px-3.5 py-3 text-right whitespace-nowrap">Análisis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-yape-50/40 transition-colors">
                  <td className="px-3.5 py-3 font-mono font-semibold text-yape-700 whitespace-nowrap">
                    {t.id}
                  </td>
                  <td className="px-3.5 py-3 font-mono text-slate-600 whitespace-nowrap">
                    {t.userId}
                  </td>
                  <td className="px-3.5 py-3 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                    {formatDateTime(t.timestamp)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatMoney(t.amount)}
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap">{t.type}</td>
                  <td className="px-3.5 py-3 max-w-[180px] truncate text-slate-700" title={t.device}>
                    {t.device}
                  </td>
                  <td className="px-3.5 py-3 text-center font-mono tabular-nums whitespace-nowrap">
                    {t.recentOps} ops
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {t.score}/100
                  </td>
                  <td className="px-3.5 py-3">
                    <RiskBadge level={t.riskLevel} />
                  </td>
                  <td className="px-3.5 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-3.5 py-3 text-right">
                    <button
                      onClick={() => onInspectTxn(t)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-yape-50 hover:bg-yape-100 text-yape-700 rounded-md font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspeccionar</span>
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-4 py-10 text-center text-slate-500">
                    No existen transacciones que coincidan con los filtros aplicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
