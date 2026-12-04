import React, { useState } from 'react';
import { X } from 'lucide-react';
import { ANALYSTS, PSEUDO_USERS } from '../engine/hybridEngine';
import type { OperationType, Transaction, TransactionInput } from '../types/fraud';
import { formatMoney } from '../utils/formatters';

interface NewTransactionModalProps {
  onClose: () => void;
  onSubmit: (form: TransactionInput) => void;
}

export const NewTransactionModal: React.FC<NewTransactionModalProps> = ({
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState<TransactionInput>({
    userId: 'USR-7821',
    amount: 1200,
    type: 'Yapeo',
    device: 'Dispositivo Android no reconocido',
    recentOps: 4,
    behavior: 'Operaciones repetitivas',
    location: 'Lima - Los Olivos',
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-fade-in">
        <div className="bg-yape-700 px-6 py-4 text-white flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base">Nueva Transacción de Prueba</h3>
            <p className="text-xs text-yape-200 mt-0.5">
              El motor predictivo evaluará automáticamente la operación al registrarla
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-yape-200 hover:text-white p-1 rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(form);
          }}
          className="p-6 space-y-4 text-xs"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Usuario seudonimizado
              </label>
              <select
                value={form.userId}
                onChange={(e) => setForm({ ...form, userId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              >
                {PSEUDO_USERS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.id} · {u.alias}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Monto de la operación (S/)
              </label>
              <input
                type="number"
                min="1"
                step="0.1"
                required
                value={form.amount}
                onChange={(e) =>
                  setForm({ ...form, amount: Number(e.target.value) })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tipo de transacción
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value as OperationType })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="Yapeo">Yapeo</option>
                <option value="QR">QR</option>
                <option value="Pago">Pago</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Número de operaciones recientes
              </label>
              <input
                type="number"
                min="1"
                max="30"
                required
                value={form.recentOps}
                onChange={(e) =>
                  setForm({ ...form, recentOps: Number(e.target.value) })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Dispositivo</label>
            <select
              value={form.device}
              onChange={(e) => setForm({ ...form, device: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            >
              <option value="Samsung Galaxy A54 (Android)">
                Samsung Galaxy A54 (Android)
              </option>
              <option value="iPhone 14 (iOS)">iPhone 14 (iOS)</option>
              <option value="Xiaomi Redmi Note 12">Xiaomi Redmi Note 12</option>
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
              value={form.behavior}
              onChange={(e) => setForm({ ...form, behavior: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            >
              <option value="Habitual">Habitual</option>
              <option value="Operaciones repetitivas">Operaciones repetitivas</option>
              <option value="Horario inusual / Madrugada">
                Horario inusual / Madrugada
              </option>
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
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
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

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-yape-600 hover:bg-yape-700 text-white font-bold cursor-pointer"
            >
              Registrar y analizar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface NewClaimModalProps {
  transactions: Transaction[];
  onClose: () => void;
  onSubmit: (data: {
    txnId: string;
    reason: string;
    priority: 'Alta' | 'Media' | 'Baja';
    assignedTo: string;
  }) => void;
}

export const NewClaimModal: React.FC<NewClaimModalProps> = ({
  transactions,
  onClose,
  onSubmit,
}) => {
  const [txnId, setTxnId] = useState(transactions[0]?.id || '');
  const [reason, setReason] = useState(
    'Reclamo posterior: usuario reporta operación no reconocida o estafa'
  );
  const [priority, setPriority] = useState<'Alta' | 'Media' | 'Baja'>('Alta');
  const [assignedTo, setAssignedTo] = useState(ANALYSTS[1]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-fade-in">
        <div className="bg-yape-700 px-6 py-4 text-white flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base">
              Registrar Caso / Reclamo Posterior
            </h3>
            <p className="text-xs text-yape-200 mt-0.5">
              Independiente de la autorización original: aplica incluso a operaciones aprobadas
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-yape-200 hover:text-white p-1 rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({ txnId, reason, priority, assignedTo });
          }}
          className="p-6 space-y-4 text-xs"
        >
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Transacción relacionada
            </label>
            <select
              value={txnId}
              onChange={(e) => setTxnId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono bg-white"
            >
              {transactions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} · {t.userId} · {formatMoney(t.amount)} ({t.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Motivo de investigación
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Prioridad</label>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as 'Alta' | 'Media' | 'Baja')
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Responsable
              </label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              >
                {ANALYSTS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-yape-600 hover:bg-yape-700 text-white font-bold cursor-pointer"
            >
              Crear caso en CRM
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
