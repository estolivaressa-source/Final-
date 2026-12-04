import React, { useState } from 'react';
import type { AuditLog, FraudAlert, FraudCase, Transaction } from '../types/fraud';
import { formatDateTime, formatMoney } from '../utils/formatters';

interface AuditViewProps {
  auditLogs: AuditLog[];
  transactions: Transaction[];
  alerts: FraudAlert[];
  cases: FraudCase[];
}

export const AuditView: React.FC<AuditViewProps> = ({
  auditLogs,
  transactions,
  alerts,
  cases,
}) => {
  const [selectedTxnId, setSelectedTxnId] = useState<string>(transactions[0]?.id || '');

  const selectedTxn = transactions.find((t) => t.id === selectedTxnId);
  const selectedAlert = alerts.find((a) => a.txnId === selectedTxnId);
  const selectedCase = cases.find((c) => c.txnId === selectedTxnId);

  const filteredLogs = selectedTxnId
    ? auditLogs.filter((l) => l.txnId === selectedTxnId)
    : auditLogs;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-xl p-5 border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Auditoría y Trazabilidad End-to-End
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Consulta el historial completo de una transacción y conoce cómo se tomó cada decisión
            </p>
          </div>
          <select
            value={selectedTxnId}
            onChange={(e) => setSelectedTxnId(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono font-semibold text-yape-800"
          >
            <option value="">Todas las transacciones ({auditLogs.length} eventos)</option>
            {transactions.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id} · {t.userId} · {t.riskLevel} ({t.score})
              </option>
            ))}
          </select>
        </div>

        {selectedTxn && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 pt-2 text-xs">
            {[
              {
                step: '1. Transacción',
                val: selectedTxn.id,
                sub: formatMoney(selectedTxn.amount),
                active: true,
              },
              {
                step: '2. Evaluación',
                val: selectedTxn.evaluation.evalId,
                sub: `${selectedTxn.evaluation.simulatedLatencyMs} ms`,
                active: true,
              },
              {
                step: '3. Puntaje',
                val: `${selectedTxn.score}/100`,
                sub: `Riesgo ${selectedTxn.riskLevel}`,
                active: true,
              },
              {
                step: '4. Decisión',
                val: selectedTxn.status,
                sub: selectedTxn.type,
                active: true,
              },
              {
                step: '5. Alerta',
                val: selectedAlert ? selectedAlert.id : 'Sin alerta',
                sub: selectedAlert ? selectedAlert.status : 'Riesgo bajo',
                active: Boolean(selectedAlert),
              },
              {
                step: '6. Caso CRM',
                val: selectedCase ? selectedCase.id : 'Sin caso',
                sub: selectedCase ? selectedCase.stage : 'No requerido',
                active: Boolean(selectedCase),
              },
              {
                step: '7. Resolución',
                val: selectedCase?.resolution ? 'Resuelto' : 'En curso',
                sub: selectedCase?.resolution || 'Bitácora activa',
                active: Boolean(selectedCase?.resolution),
              },
            ].map((node, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg border ${
                  node.active
                    ? 'bg-yape-50 border-yape-200'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                <div className="text-[11px] font-bold text-yape-800">{node.step}</div>
                <div className="font-mono font-bold text-slate-900 mt-1 truncate">
                  {node.val}
                </div>
                <div className="text-[11px] text-slate-600 truncate mt-0.5">{node.sub}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tabla de Bitácora */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">
            Bitácora de Actividades ({filteredLogs.length} registros)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-800 text-white font-semibold">
              <tr>
                <th className="px-3.5 py-3 whitespace-nowrap">Fecha y Hora</th>
                <th className="px-3.5 py-3 whitespace-nowrap">ID Transacción</th>
                <th className="px-3.5 py-3 whitespace-nowrap">ID Evaluación</th>
                <th className="px-3.5 py-3 text-right whitespace-nowrap">Puntaje</th>
                <th className="px-3.5 py-3 whitespace-nowrap">Motor / Reglas</th>
                <th className="px-3.5 py-3 whitespace-nowrap">Acción aplicada</th>
                <th className="px-3.5 py-3 whitespace-nowrap">Usuario responsable</th>
                <th className="px-3.5 py-3">Cambios e historial de estados</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-3.5 py-3 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                    {formatDateTime(log.timestamp)}
                  </td>
                  <td className="px-3.5 py-3 font-mono font-bold text-yape-700 whitespace-nowrap">
                    {log.txnId}
                  </td>
                  <td className="px-3.5 py-3 font-mono text-slate-600 whitespace-nowrap">
                    {log.evalId}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                    {log.score}
                  </td>
                  <td className="px-3.5 py-3 text-[11px] text-slate-600 max-w-[190px] truncate" title={log.engineVersion}>
                    {log.engineVersion}
                  </td>
                  <td className="px-3.5 py-3 font-semibold text-slate-900 whitespace-nowrap">
                    {log.action}
                  </td>
                  <td className="px-3.5 py-3 text-slate-700 whitespace-nowrap">
                    {log.userResponsible}
                  </td>
                  <td className="px-3.5 py-3">
                    <div className="text-slate-800">{log.changes}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {log.stateHistory.join(' → ')}
                    </div>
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
