import React, { useState } from 'react';
import { Cpu, Info } from 'lucide-react';
import { PSEUDO_USERS } from '../engine/hybridEngine';
import type { Transaction, TransactionInput } from '../types/fraud';
import { formatDateTime, formatMoney } from '../utils/formatters';
import { RiskBadge } from './Badges';

interface PredictiveEngineViewProps {
  transactions: Transaction[];
  selectedTxn: Transaction | null;
  onSelectTxn: (txn: Transaction) => void;
  onRunTestTxn: (input: TransactionInput) => void;
}

export const PredictiveEngineView: React.FC<PredictiveEngineViewProps> = ({
  transactions,
  selectedTxn,
  onSelectTxn,
  onRunTestTxn,
}) => {
  const [quickForm, setQuickForm] = useState<TransactionInput>({
    userId: 'USR-7821',
    amount: 2400,
    type: 'Yapeo',
    device: 'Dispositivo Android no reconocido',
    recentOps: 5,
    behavior: 'Operaciones repetitivas',
    location: 'Ubicación anómala / IP externa',
  });

  const active = selectedTxn || transactions[0];
  const evalData = active?.evaluation;

  const applyPreset = (preset: 'normal' | 'medium' | 'high') => {
    if (preset === 'normal') {
      setQuickForm({
        userId: 'USR-7821',
        amount: 25,
        type: 'Yapeo',
        device: 'Samsung Galaxy A54 (Android)',
        recentOps: 1,
        behavior: 'Habitual',
        location: 'Lima - Los Olivos',
      });
    } else if (preset === 'medium') {
      setQuickForm({
        userId: 'USR-4410',
        amount: 650,
        type: 'Pago',
        device: 'iPhone 15 Pro (Nuevo)',
        recentOps: 3,
        behavior: 'Habitual',
        location: 'Lima - Miraflores',
      });
    } else {
      setQuickForm({
        userId: 'USR-7821',
        amount: 3500,
        type: 'Yapeo',
        device: 'Dispositivo desconocido (Emulador)',
        recentOps: 7,
        behavior: 'Operaciones repetitivas',
        location: 'Ubicación anómala / IP externa',
      });
    }
  };

  const scoreTextClass = !evalData
    ? 'text-slate-700'
    : evalData.score >= 70
    ? 'text-rose-600'
    : evalData.score >= 30
    ? 'text-amber-600'
    : 'text-emerald-600';

  const barBgClass = !evalData
    ? 'bg-slate-400'
    : evalData.score >= 70
    ? 'bg-rose-500'
    : evalData.score >= 30
    ? 'bg-amber-500'
    : 'bg-emerald-500';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-yape-50 border border-yape-200 rounded-xl p-4 flex items-start gap-3 text-xs text-yape-900">
        <Info className="w-5 h-5 text-yape-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Nota académica de simulación:</strong> Este módulo implementa una simulación funcional de un motor predictivo híbrido (Reglas de negocio + Detección de anomalías + Clasificación supervisada simulada mediante ponderación logística). No utiliza un modelo entrenado con datos reales de producción.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Columna izquierda: Detalle de evaluación */}
        <div className="xl:col-span-7 bg-white rounded-xl p-6 border border-slate-200 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Explicabilidad y Resultado del Motor Predictivo
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Desglose de factores que influyeron en el puntaje de riesgo
              </p>
            </div>
            <select
              value={active?.id || ''}
              onChange={(e) => {
                const found = transactions.find((t) => t.id === e.target.value);
                if (found) onSelectTxn(found);
              }}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono font-semibold text-yape-800"
            >
              {transactions.slice(0, 30).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} · {formatMoney(t.amount)} · {t.riskLevel} ({t.score})
                </option>
              ))}
            </select>
          </div>

          {active && evalData && (
            <>
              {/* Resumen numérico */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 py-2">
                <div>
                  <div className="text-xs text-slate-500 font-medium">Puntaje obtenido</div>
                  <div className={`text-4xl font-extrabold mt-1 font-mono tabular-nums ${scoreTextClass}`}>
                    {evalData.score}
                    <span className="text-base font-semibold text-slate-400">/100</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full mt-2.5 overflow-hidden">
                    <div
                      className={`h-full ${barBgClass} transition-all duration-300`}
                      style={{ width: `${evalData.score}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Nivel:</span>
                    <RiskBadge level={evalData.riskLevel} />
                  </div>
                  <div>
                    <span className="text-slate-500">ID Transacción:</span>{' '}
                    <span className="font-mono font-semibold text-yape-700">{active.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">ID Evaluación:</span>{' '}
                    <span className="font-mono font-semibold text-slate-800">{evalData.evalId}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Fecha/Hora:</span>{' '}
                    <span className="font-mono tabular-nums text-slate-700">
                      {formatDateTime(evalData.evaluatedAt)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-500">Usuario:</span>{' '}
                    <span className="font-mono font-semibold text-slate-800">{active.userId}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Operación:</span>{' '}
                    <span className="font-mono font-semibold text-slate-800">
                      {formatMoney(active.amount)} · {active.type}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Latencia sim.:</span>{' '}
                    <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                      {evalData.simulatedLatencyMs} ms
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Prob. ML sim.:</span>{' '}
                    <span className="font-mono font-semibold text-slate-800 tabular-nums">
                      {evalData.mlProbabilitySim}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Recomendación del sistema */}
              <div
                className={`p-4 rounded-xl border ${
                  evalData.riskLevel === 'Alto'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : evalData.riskLevel === 'Medio'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                <div className="text-xs font-bold">
                  Recomendación del sistema · Decisión: {active.status}
                </div>
                <p className="text-sm font-semibold mt-1">{evalData.recommendation}</p>
                <p className="text-xs mt-1.5 opacity-90 leading-relaxed">{evalData.explanation}</p>
              </div>

              {/* Factores detectados */}
              <div>
                <h3 className="text-xs font-bold text-slate-700 mb-3">
                  Factores detectados por capa analítica
                </h3>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {evalData.factors.map((f, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-white flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="text-[11px] font-medium text-yape-700">{f.layer}</div>
                        <div className="text-xs font-bold text-slate-900 mt-0.5">{f.label}</div>
                        <p className="text-xs text-slate-500 mt-0.5">{f.detail}</p>
                      </div>
                      <span className="font-mono text-xs font-bold text-yape-800 bg-yape-50 px-2.5 py-1 rounded-md shrink-0 tabular-nums">
                        +{f.impact} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Columna derecha: Laboratorio de evaluación */}
        <div className="xl:col-span-5 bg-white rounded-xl p-6 border border-slate-200 space-y-5 h-fit">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Laboratorio de Evaluación en Vivo
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Simula una operación para calcular su riesgo y disparar el flujo completo
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset('normal')}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer whitespace-nowrap"
            >
              Escenario Bajo (S/ 25)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('medium')}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 cursor-pointer whitespace-nowrap"
            >
              Escenario Medio (Nuevo equipo)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('high')}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 cursor-pointer whitespace-nowrap"
            >
              Escenario Alto (S/ 3,500)
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onRunTestTxn(quickForm);
            }}
            className="space-y-3.5 text-xs"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Usuario</label>
                <select
                  value={quickForm.userId}
                  onChange={(e) => setQuickForm({ ...quickForm, userId: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  {PSEUDO_USERS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.id} (Prom. S/ {u.avgAmount})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Monto (S/)</label>
                <input
                  type="number"
                  min="1"
                  step="0.1"
                  required
                  value={quickForm.amount}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, amount: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tipo operación</label>
                <select
                  value={quickForm.type}
                  onChange={(e) =>
                    setQuickForm({
                      ...quickForm,
                      type: e.target.value as TransactionInput['type'],
                    })
                  }
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Yapeo">Yapeo</option>
                  <option value="QR">QR</option>
                  <option value="Pago">Pago</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Operaciones recientes
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  required
                  value={quickForm.recentOps}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, recentOps: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Dispositivo</label>
              <select
                value={quickForm.device}
                onChange={(e) => setQuickForm({ ...quickForm, device: e.target.value })}
                className="w-full px-2.5 py-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="Samsung Galaxy A54 (Android)">
                  Samsung Galaxy A54 (Android) · Habitual USR-7821
                </option>
                <option value="iPhone 14 (iOS)">
                  iPhone 14 (iOS) · Habitual USR-4410
                </option>
                <option value="iPhone 15 Pro (Nuevo)">iPhone 15 Pro (Nuevo)</option>
                <option value="Dispositivo Android no reconocido">
                  Dispositivo Android no reconocido
                </option>
                <option value="Dispositivo desconocido (Emulador)">
                  Dispositivo desconocido (Emulador)
                </option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Historial de comportamiento
              </label>
              <select
                value={quickForm.behavior}
                onChange={(e) => setQuickForm({ ...quickForm, behavior: e.target.value })}
                className="w-full px-2.5 py-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="Habitual">Habitual</option>
                <option value="Operaciones repetitivas">Operaciones repetitivas</option>
                <option value="Horario inusual / Madrugada">Horario inusual / Madrugada</option>
                <option value="Desviación abrupta del historial">
                  Desviación abrupta del historial
                </option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Ubicación de referencia ficticia
              </label>
              <select
                value={quickForm.location}
                onChange={(e) => setQuickForm({ ...quickForm, location: e.target.value })}
                className="w-full px-2.5 py-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="Lima - Los Olivos">Lima - Los Olivos</option>
                <option value="Lima - Miraflores">Lima - Miraflores</option>
                <option value="Arequipa - Cercado">Arequipa - Cercado</option>
                <option value="Trujillo - Víctor Larco">Trujillo - Víctor Larco</option>
                <option value="Ubicación anómala / IP externa">
                  Ubicación anómala / IP externa
                </option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-yape-600 hover:bg-yape-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Cpu className="w-4 h-4" />
              <span>Evaluar transacción</span>
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
              <div className="font-mono font-bold">0 – 29</div>
              <div className="text-[11px]">Bajo · Aprobar</div>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200">
              <div className="font-mono font-bold">30 – 69</div>
              <div className="text-[11px]">Medio · MFA</div>
            </div>
            <div className="p-2.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-200">
              <div className="font-mono font-bold">70 – 100</div>
              <div className="text-[11px]">Alto · Retener</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
