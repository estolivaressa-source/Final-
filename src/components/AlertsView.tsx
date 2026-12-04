import React, { useState } from 'react';
import { Kanban, Send } from 'lucide-react';
import { ANALYSTS } from '../engine/hybridEngine';
import type { AlertPriority, AlertStatus, FraudAlert } from '../types/fraud';
import { formatDateTime, formatMoney, formatShortDate } from '../utils/formatters';
import { PriorityText, StatusBadge } from './Badges';

interface AlertsViewProps {
  alerts: FraudAlert[];
  selectedAlert: FraudAlert | null;
  onSelectAlert: (alert: FraudAlert) => void;
  onUpdateAlert: (
    alertId: string,
    updates: Partial<FraudAlert>,
    auditNote: string
  ) => void;
  onCreateCaseFromAlert: (alert: FraudAlert) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  selectedAlert,
  onSelectAlert,
  onUpdateAlert,
  onCreateCaseFromAlert,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [obsText, setObsText] = useState('');

  const filtered = alerts.filter(
    (a) => statusFilter === 'Todos' || a.status === statusFilter
  );

  const current = selectedAlert
    ? alerts.find((a) => a.id === selectedAlert.id) || filtered[0]
    : filtered[0];

  const handleSaveObservation = () => {
    if (!current || !obsText.trim()) return;
    const clean = obsText.trim();
    onUpdateAlert(
      current.id,
      { notes: [...current.notes, clean] },
      `Observación agregada en ${current.id}: "${clean}"`
    );
    setObsText('');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-in">
      {/* Bandeja */}
      <div className="xl:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Bandeja de Alertas Antifraude
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Transacciones sospechosas encoladas para revisión del equipo antifraude
            </p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700"
          >
            <option value="Todos">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="En investigación">En investigación</option>
            <option value="Confirmado como fraude">Confirmado como fraude</option>
            <option value="Operación legítima">Operación legítima</option>
            <option value="Cerrado">Cerrado</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-3.5 py-3">Alerta</th>
                <th className="px-3.5 py-3">Transacción / Usuario</th>
                <th className="px-3.5 py-3 text-right">Monto</th>
                <th className="px-3.5 py-3 text-right">Puntaje</th>
                <th className="px-3.5 py-3">Prioridad</th>
                <th className="px-3.5 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => {
                const isSelected = current?.id === a.id;
                return (
                  <tr
                    key={a.id}
                    onClick={() => onSelectAlert(a)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-yape-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-3.5 py-3">
                      <div className="font-mono font-bold text-yape-700">{a.id}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {formatShortDate(a.timestamp)}
                      </div>
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="font-mono font-semibold text-slate-800">{a.txnId}</div>
                      <div className="font-mono text-[11px] text-slate-500">{a.userId}</div>
                    </td>
                    <td className="px-3.5 py-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatMoney(a.amount)}
                    </td>
                    <td className="px-3.5 py-3 text-right font-mono font-bold text-rose-600 tabular-nums">
                      {a.score}
                    </td>
                    <td className="px-3.5 py-3">
                      <PriorityText priority={a.priority} />
                    </td>
                    <td className="px-3.5 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No existen alertas con el filtro seleccionado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Panel de detalle */}
      <div className="xl:col-span-5">
        {current ? (
          <div className="bg-white rounded-xl p-5 border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div>
                <div className="font-mono text-xs font-bold text-yape-700">{current.id}</div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{current.reason}</h3>
                <p className="text-xs text-slate-500 mt-1 font-mono">
                  {current.txnId} · {current.userId} · {formatDateTime(current.timestamp)}
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-lg font-extrabold font-mono text-rose-600 tabular-nums">
                  {current.score}/100
                </div>
                <div className="text-xs font-mono font-bold text-slate-800 tabular-nums">
                  {formatMoney(current.amount)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Responsable</label>
                <select
                  value={current.assignedTo}
                  onChange={(e) =>
                    onUpdateAlert(
                      current.id,
                      { assignedTo: e.target.value },
                      `Responsable asignado en ${current.id}: ${e.target.value}`
                    )
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Sin asignar">Sin asignar</option>
                  {ANALYSTS.map((an) => (
                    <option key={an} value={an}>
                      {an}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Prioridad</label>
                <select
                  value={current.priority}
                  onChange={(e) =>
                    onUpdateAlert(
                      current.id,
                      { priority: e.target.value as AlertPriority },
                      `Prioridad de ${current.id} cambiada a ${e.target.value}`
                    )
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Baja">Baja</option>
                  <option value="Media">Media</option>
                  <option value="Alta">Alta</option>
                  <option value="Crítica">Crítica</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Estado</label>
                <select
                  value={current.status}
                  onChange={(e) =>
                    onUpdateAlert(
                      current.id,
                      { status: e.target.value as AlertStatus },
                      `Estado de ${current.id} actualizado a "${e.target.value}"`
                    )
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-semibold"
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="En investigación">En investigación</option>
                  <option value="Confirmado como fraude">Confirmado como fraude</option>
                  <option value="Operación legítima">Operación legítima</option>
                  <option value="Cerrado">Cerrado</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => onCreateCaseFromAlert(current)}
              className="w-full py-2.5 px-4 bg-yape-600 hover:bg-yape-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Kanban className="w-4 h-4" />
              <span>Abrir o gestionar caso en CRM</span>
            </button>

            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <label className="block text-xs font-bold text-slate-800">
                Observaciones del analista
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={obsText}
                  onChange={(e) => setObsText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveObservation()}
                  placeholder="Agregar observación sobre la revisión..."
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-500"
                />
                <button
                  type="button"
                  onClick={handleSaveObservation}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Guardar</span>
                </button>
              </div>
              <ul className="space-y-1.5 max-h-32 overflow-y-auto text-xs text-slate-700">
                {current.notes.map((n, i) => (
                  <li
                    key={i}
                    className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-100"
                  >
                    {n}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-800 mb-2">
                Historial de la alerta
              </div>
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {current.history.map((h, i) => (
                  <div
                    key={i}
                    className="text-xs flex items-start justify-between gap-3 text-slate-600"
                  >
                    <span>{h.detail}</span>
                    <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                      {formatShortDate(h.date)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-xs text-slate-500">
            Selecciona una alerta de la bandeja para ver sus detalles y gestionarla.
          </div>
        )}
      </div>
    </div>
  );
};
