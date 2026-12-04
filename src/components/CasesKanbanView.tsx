import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { ANALYSTS } from '../engine/hybridEngine';
import type { CaseStage, FraudCase } from '../types/fraud';
import { formatDateTime } from '../utils/formatters';
import { PriorityText } from './Badges';

interface CasesKanbanViewProps {
  cases: FraudCase[];
  selectedCase: FraudCase | null;
  onSelectCase: (c: FraudCase) => void;
  onMoveStage: (caseId: string, newStage: CaseStage) => void;
  onUpdateCase: (
    caseId: string,
    updates: Partial<FraudCase>,
    logText?: string
  ) => void;
  onOpenNewClaim: () => void;
}

const STAGES: CaseStage[] = [
  'Nuevos casos',
  'En investigación',
  'En revisión',
  'Resueltos',
  'Cerrados',
];

export const CasesKanbanView: React.FC<CasesKanbanViewProps> = ({
  cases,
  selectedCase,
  onSelectCase,
  onMoveStage,
  onUpdateCase,
  onOpenNewClaim,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [followText, setFollowText] = useState('');
  const [resolutionInput, setResolutionInput] = useState('');

  const activeCase = selectedCase
    ? cases.find((c) => c.id === selectedCase.id) || null
    : cases[0] || null;

  useEffect(() => {
    if (activeCase) {
      setResolutionInput(activeCase.resolution || '');
    }
  }, [activeCase?.id]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-yape-700">
            Odoo CRM Simulado · Atención asíncrona e independiente de la autorización
          </div>
          <h2 className="text-base font-bold text-slate-900 mt-0.5">
            Gestión de Casos de Fraude y Reclamos
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Arrastra las tarjetas entre columnas o usa las flechas. También permite abrir reclamos posteriores sobre operaciones ya aprobadas.
          </p>
        </div>
        <button
          onClick={onOpenNewClaim}
          className="px-4 py-2 bg-yape-600 hover:bg-yape-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo caso / Reclamo posterior</span>
        </button>
      </div>

      {/* Tablero Kanban 5 columnas */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {STAGES.map((stage, stageIdx) => {
          const stageCases = cases.filter((c) => c.stage === stage);
          return (
            <div
              key={stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedId) {
                  onMoveStage(draggedId, stage);
                  setDraggedId(null);
                }
              }}
              className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex flex-col min-h-[340px]"
            >
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-xs font-bold text-slate-800">{stage}</span>
                <span className="font-mono text-xs font-bold text-yape-700 tabular-nums">
                  {stageCases.length}
                </span>
              </div>

              <div className="space-y-2.5 flex-1">
                {stageCases.map((c) => {
                  const isSelected = activeCase?.id === c.id;
                  return (
                    <div
                      key={c.id}
                      draggable
                      onDragStart={() => setDraggedId(c.id)}
                      onClick={() => onSelectCase(c)}
                      className={`bg-white rounded-lg p-3 border cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-yape-600 ring-2 ring-yape-500/20'
                          : 'border-slate-200 hover:border-yape-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-yape-700">
                          {c.id}
                        </span>
                        <PriorityText priority={c.priority} />
                      </div>
                      <div className="text-xs font-semibold text-slate-900 mt-1.5 line-clamp-2">
                        {c.reason}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1.5 font-mono">
                        {c.txnId} · {c.userId}
                      </div>
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span className="truncate">{c.assignedTo}</span>
                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {stageIdx > 0 && (
                            <button
                              type="button"
                              onClick={() => onMoveStage(c.id, STAGES[stageIdx - 1])}
                              title="Mover a etapa anterior"
                              className="p-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 cursor-pointer"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {stageIdx < STAGES.length - 1 && (
                            <button
                              type="button"
                              onClick={() => onMoveStage(c.id, STAGES[stageIdx + 1])}
                              title="Avanzar a siguiente etapa"
                              className="p-1 bg-yape-50 hover:bg-yape-100 rounded text-yape-800 cursor-pointer"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {stageCases.length === 0 && (
                  <div className="py-10 text-center text-[11px] text-slate-400">
                    Sin casos en esta columna
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detalle completo del caso seleccionado */}
      {activeCase && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="font-mono font-bold text-sm text-yape-700">
                {activeCase.id}
              </span>
              <span>·</span>
              <span className="font-semibold text-slate-800">{activeCase.stage}</span>
              <span>·</span>
              <span>{activeCase.originType}</span>
            </div>
            <h3 className="font-bold text-slate-900 text-sm">{activeCase.reason}</h3>
            <div className="text-slate-600 space-y-1">
              <div>
                Transacción:{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {activeCase.txnId}
                </span>{' '}
                · Usuario:{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {activeCase.userId}
                </span>
              </div>
              <div>
                Fecha de apertura:{' '}
                <span className="font-mono tabular-nums">
                  {formatDateTime(activeCase.openedAt)}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Responsable asignado
              </label>
              <select
                value={activeCase.assignedTo}
                onChange={(e) =>
                  onUpdateCase(
                    activeCase.id,
                    { assignedTo: e.target.value },
                    `Responsable reasignado a ${e.target.value}`
                  )
                }
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
              >
                {ANALYSTS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2">
              <div className="font-bold text-slate-800 mb-1.5">
                Evidencias referenciadas
              </div>
              <ul className="space-y-1 text-slate-600">
                {activeCase.evidences.map((ev, idx) => (
                  <li
                    key={idx}
                    className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100"
                  >
                    {ev}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-bold text-slate-800">Historial de seguimiento</div>
            <div className="space-y-2 max-h-44 overflow-y-auto bg-slate-50 p-3 rounded-lg border border-slate-100">
              {activeCase.followUp.map((f, i) => (
                <div
                  key={i}
                  className="border-b border-slate-200/70 pb-2 last:border-0 last:pb-0"
                >
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-yape-700">{f.author}</span>
                    <span className="font-mono tabular-nums">
                      {formatDateTime(f.date)}
                    </span>
                  </div>
                  <div className="text-slate-700 mt-0.5">{f.text}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={followText}
                onChange={(e) => setFollowText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && followText.trim()) {
                    onUpdateCase(activeCase.id, {}, followText.trim());
                    setFollowText('');
                  }
                }}
                placeholder="Registrar avance del seguimiento..."
                className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  if (!followText.trim()) return;
                  onUpdateCase(activeCase.id, {}, followText.trim());
                  setFollowText('');
                }}
                className="px-3 py-1.5 bg-yape-600 hover:bg-yape-700 text-white font-semibold rounded-lg cursor-pointer whitespace-nowrap"
              >
                Añadir
              </button>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-bold text-slate-800">Resolución final</div>
            <textarea
              rows={5}
              value={resolutionInput}
              onChange={(e) => setResolutionInput(e.target.value)}
              placeholder="Documenta la resolución final (fraude confirmado, falso positivo, devolución o cierre)..."
              className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-500"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateCase(
                    activeCase.id,
                    { resolution: resolutionInput, stage: 'Resueltos' },
                    `Resolución registrada: ${resolutionInput || 'Resuelto'}`
                  )
                }
                className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg cursor-pointer whitespace-nowrap"
              >
                Guardar como Resuelto
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateCase(
                    activeCase.id,
                    {
                      resolution: resolutionInput || 'Caso cerrado tras verificación',
                      stage: 'Cerrados',
                    },
                    'Caso cerrado definitivamente.'
                  )
                }
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg cursor-pointer whitespace-nowrap"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
