import React from 'react';
import { Play, Pause, RotateCcw, Plus, Eye } from 'lucide-react';
import type { Transaction } from '../types/fraud';
import { formatMoney, formatTimeOnly } from '../utils/formatters';
import { RiskBadge, StatusBadge } from './Badges';

export interface SimFeedItem extends Transaction {
  scenarioLabel: string;
}

interface SimulatorViewProps {
  simRunning: boolean;
  simPaused: boolean;
  simFeed: SimFeedItem[];
  simCount: number;
  totalSystemTxns: number;
  retainedCount: number;
  pendingAlertsCount: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onTriggerSingle: () => void;
  onInspectTxn: (txn: Transaction) => void;
}

export const SimulatorView: React.FC<SimulatorViewProps> = ({
  simRunning,
  simPaused,
  simFeed,
  simCount,
  totalSystemTxns,
  retainedCount,
  pendingAlertsCount,
  onStart,
  onPause,
  onResume,
  onReset,
  onTriggerSingle,
  onInspectTxn,
}) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-gradient-to-br from-yape-800 via-yape-700 to-yape-600 rounded-xl p-6 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-yape-200">
              Demostración interactiva · Generación automática de escenarios
            </div>
            <h2 className="text-2xl font-extrabold text-balance">
              Simulación en Tiempo Real del Motor Antifraude
            </h2>
            <p className="text-xs sm:text-sm text-yape-100 leading-relaxed">
              Genera operaciones ficticias continuas (transferencias habituales de S/ 15 y S/ 50, montos elevados de S/ 3,500, ráfagas consecutivas, cambios de dispositivo y operaciones repetitivas), calcula el puntaje de riesgo, dispara alertas y actualiza el Dashboard en vivo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!simRunning ? (
              <button
                onClick={onStart}
                className="px-6 py-3.5 bg-yapeteal-500 hover:bg-yapeteal-400 text-slate-950 font-extrabold text-sm rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5" />
                <span>INICIAR SIMULACIÓN</span>
              </button>
            ) : (
              <>
                {!simPaused ? (
                  <button
                    onClick={onPause}
                    className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Pausar</span>
                  </button>
                ) : (
                  <button
                    onClick={onResume}
                    className="px-5 py-3 bg-yapeteal-500 hover:bg-yapeteal-400 text-slate-950 font-bold text-xs rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4" />
                    <span>Continuar</span>
                  </button>
                )}
                <button
                  onClick={onTriggerSingle}
                  className="px-4 py-3 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs rounded-xl border border-white/25 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Generar 1 operación</span>
                </button>
              </>
            )}
            <button
              onClick={onReset}
              className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reiniciar</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/15 text-xs">
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-yape-200">Generadas en sesión</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums mt-0.5">
              {simCount}
            </div>
          </div>
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-yape-200">Total en sistema</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums mt-0.5">
              {totalSystemTxns}
            </div>
          </div>
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-yape-200">Retenidas (Riesgo Alto)</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-rose-200 mt-0.5">
              {retainedCount}
            </div>
          </div>
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-yape-200">Alertas pendientes</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-200 mt-0.5">
              {pendingAlertsCount}
            </div>
          </div>
        </div>
      </div>

      {/* Tabla en tiempo real */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Operaciones Evaluadas en Tiempo Real
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Estado: {simRunning ? (simPaused ? 'En pausa' : 'Ejecutando escenarios cada 2.2 s') : 'En espera'}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Hora</th>
                <th className="px-4 py-3">ID Txn</th>
                <th className="px-4 py-3">Escenario simulado</th>
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3 text-right">Monto</th>
                <th className="px-4 py-3 text-right">Puntaje</th>
                <th className="px-4 py-3">Riesgo</th>
                <th className="px-4 py-3">Decisión</th>
                <th className="px-4 py-3 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {simFeed.map((item) => (
                <tr key={item.id} className="animate-fade-in hover:bg-yape-50/40">
                  <td className="px-4 py-3 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                    {formatTimeOnly(item.timestamp)}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-yape-700 whitespace-nowrap">
                    {item.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {item.scenarioLabel}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap">
                    {item.userId}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatMoney(item.amount)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">
                    {item.score}/100
                  </td>
                  <td className="px-4 py-3">
                    <RiskBadge level={item.riskLevel} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => onInspectTxn(item)}
                      className="inline-flex items-center gap-1 text-yape-700 hover:text-yape-800 font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver análisis</span>
                    </button>
                  </td>
                </tr>
              ))}
              {simFeed.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-slate-500">
                    Presiona <strong>INICIAR SIMULACIÓN</strong> para observar transacciones generándose y evaluándose automáticamente.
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
