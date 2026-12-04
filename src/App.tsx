import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Cpu,
  FileText,
  Info,
  Kanban,
  LayoutDashboard,
  ListFilter,
  LogOut,
  Menu,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Target,
  X,
} from 'lucide-react';
import { AcademicGoalsView } from './components/AcademicGoalsView';
import { AlertsView } from './components/AlertsView';
import { AuditView } from './components/AuditView';
import { CasesKanbanView } from './components/CasesKanbanView';
import { DashboardView } from './components/DashboardView';
import { LoginScreen } from './components/LoginScreen';
import { NewClaimModal, NewTransactionModal } from './components/Modals';
import { PredictiveEngineView } from './components/PredictiveEngineView';
import { ReportsView } from './components/ReportsView';
import { SimulatorView, type SimFeedItem } from './components/SimulatorView';
import { TransactionsView } from './components/TransactionsView';
import {
  ANALYSTS,
  ENGINE_VERSION,
  createInitialState,
  evaluateTransactionHybrid,
} from './engine/hybridEngine';
import type {
  AppDataState,
  AuditLog,
  CaseStage,
  FraudAlert,
  FraudCase,
  Transaction,
  TransactionInput,
  UserSession,
} from './types/fraud';
import { formatMoney } from './utils/formatters';

type TabId =
  | 'dashboard'
  | 'transactions'
  | 'engine'
  | 'alerts'
  | 'cases'
  | 'simulator'
  | 'reports'
  | 'audit'
  | 'kpis';

interface ToastItem {
  id: number;
  title: string;
  message: string;
  tone: 'danger' | 'warning' | 'success' | 'info';
}

const STORAGE_KEY = 'yapeguard_demo_state_v1';
const SESSION_KEY = 'yapeguard_session_v1';

interface SimScenario extends TransactionInput {
  label: string;
}

const SIM_SCENARIOS: SimScenario[] = [
  {
    label: 'Transferencia habitual de S/ 15',
    userId: 'USR-7821',
    amount: 15,
    type: 'Yapeo',
    device: 'Samsung Galaxy A54 (Android)',
    recentOps: 1,
    behavior: 'Habitual',
    location: 'Lima - Los Olivos',
  },
  {
    label: 'Transferencia de S/ 50',
    userId: 'USR-6640',
    amount: 50,
    type: 'QR',
    device: 'iPhone 13 (iOS)',
    recentOps: 1,
    behavior: 'Habitual',
    location: 'Lima - Surco',
  },
  {
    label: 'Transferencia inusualmente elevada de S/ 3,500',
    userId: 'USR-9034',
    amount: 3500,
    type: 'Yapeo',
    device: 'Dispositivo desconocido (Emulador)',
    recentOps: 4,
    behavior: 'Desviación abrupta del historial',
    location: 'Ubicación anómala / IP externa',
  },
  {
    label: 'Varias transferencias consecutivas',
    userId: 'USR-5529',
    amount: 320,
    type: 'Yapeo',
    device: 'Samsung S23 (Android)',
    recentOps: 7,
    behavior: 'Operaciones repetitivas',
    location: 'Trujillo - Víctor Larco',
  },
  {
    label: 'Cambio inusual de dispositivo',
    userId: 'USR-4410',
    amount: 420,
    type: 'Pago',
    device: 'Xiaomi Poco X5 (No registrado)',
    recentOps: 2,
    behavior: 'Habitual',
    location: 'Lima - Miraflores',
  },
  {
    label: 'Operaciones repetitivas en periodo corto',
    userId: 'USR-1182',
    amount: 1450,
    type: 'Yapeo',
    device: 'Dispositivo Android no reconocido',
    recentOps: 8,
    behavior: 'Operaciones repetitivas',
    location: 'Ubicación anómala / IP externa',
  },
];

export default function App() {
  const [user, setUser] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [state, setState] = useState<AppDataState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return createInitialState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [showNewTxnModal, setShowNewTxnModal] = useState(false);
  const [showNewClaimModal, setShowNewClaimModal] = useState(false);
  const [selectedTxnForInspect, setSelectedTxnForInspect] =
    useState<Transaction | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);
  const [selectedCase, setSelectedCase] = useState<FraudCase | null>(null);

  // Simulador en tiempo real
  const [simRunning, setSimRunning] = useState(false);
  const [simPaused, setSimPaused] = useState(false);
  const [simFeed, setSimFeed] = useState<SimFeedItem[]>([]);
  const [simCount, setSimCount] = useState(0);

  const addToast = useCallback(
    (title: string, message: string, tone: ToastItem['tone'] = 'info') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [{ id, title, message, tone }, ...prev].slice(0, 4));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5500);
    },
    []
  );

  const handleLogin = (userData: UserSession, remember: boolean) => {
    setUser(userData);
    if (remember) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(userData));
    }
    addToast(
      'Sesión iniciada',
      'Bienvenido al panel de monitoreo Yape Guard.',
      'success'
    );
  };

  const handleLogout = () => {
    setSimRunning(false);
    setSimPaused(false);
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  const handleResetDemo = () => {
    const fresh = createInitialState();
    setState(fresh);
    setSimFeed([]);
    setSimCount(0);
    setSimRunning(false);
    setSimPaused(false);
    setSelectedTxnForInspect(null);
    setSelectedAlert(null);
    setSelectedCase(null);
    addToast(
      'Demo reiniciada',
      'Se restauró el conjunto inicial de datos ficticios.',
      'info'
    );
  };

  const processNewTransaction = useCallback(
    (input: TransactionInput, sourceLabel = 'Registro manual de prueba') => {
      const ts = new Date().toISOString();
      const txnId = `TXN-${Math.floor(8500 + Math.random() * 1499)}`;
      const evalResult = evaluateTransactionHybrid({ ...input, timestamp: ts });

      const newTxn: Transaction = {
        id: txnId,
        userId: input.userId,
        timestamp: ts,
        amount: Number(input.amount),
        type: input.type,
        device: input.device,
        recentOps: Number(input.recentOps),
        behavior: input.behavior,
        location: input.location,
        score: evalResult.score,
        riskLevel: evalResult.riskLevel,
        status: evalResult.operationStatus,
        evaluation: evalResult,
      };

      const newAudits: AuditLog[] = [
        {
          id: `AUD-${Math.floor(9100 + Math.random() * 8899)}`,
          txnId,
          evalId: evalResult.evalId,
          timestamp: ts,
          score: evalResult.score,
          engineVersion: evalResult.engineVersion,
          action: evalResult.operationStatus,
          userResponsible: sourceLabel,
          changes: `Evaluación predictiva (${evalResult.riskLevel} · ${evalResult.score}/100): ${evalResult.recommendation}`,
          stateHistory: [
            'Solicitud recibida',
            `Evaluación ${evalResult.evalId}`,
            evalResult.operationStatus,
          ],
        },
      ];

      let createdAlert: FraudAlert | null = null;
      let createdCase: FraudCase | null = null;

      if (evalResult.riskLevel !== 'Bajo') {
        const alertId = `ALT-${Math.floor(3200 + Math.random() * 6799)}`;
        const priority = evalResult.riskLevel === 'Alto' ? 'Crítica' : 'Media';
        createdAlert = {
          id: alertId,
          txnId,
          userId: input.userId,
          amount: Number(input.amount),
          score: evalResult.score,
          reason: evalResult.factors[0]?.label || 'Comportamiento atípico',
          timestamp: ts,
          priority,
          status: 'Pendiente',
          assignedTo: 'Sin asignar',
          notes: [`Generada automáticamente por ${sourceLabel}.`],
          history: [
            {
              date: ts,
              detail: `Alerta generada (Puntaje ${evalResult.score}/100, Nivel ${evalResult.riskLevel})`,
            },
          ],
        };

        newAudits.unshift({
          id: `AUD-${Math.floor(9100 + Math.random() * 8899)}`,
          txnId,
          evalId: evalResult.evalId,
          timestamp: ts,
          score: evalResult.score,
          engineVersion: evalResult.engineVersion,
          action: `Alerta ${alertId} creada`,
          userResponsible: 'Integrador de Eventos (Auto)',
          changes: `Entrega asíncrona al panel de alertas (Prioridad ${priority})`,
          stateHistory: ['Evento emitido', 'Deduplicado', 'Alerta Pendiente'],
        });

        if (evalResult.riskLevel === 'Alto') {
          const caseId = `CAS-${Math.floor(600 + Math.random() * 399)}`;
          createdCase = {
            id: caseId,
            txnId,
            alertId,
            userId: input.userId,
            reason: evalResult.factors[0]?.label || 'Riesgo Alto detectado',
            priority: 'Alta',
            assignedTo: 'Equipo Antifraude - Turno A',
            openedAt: ts,
            stage: 'Nuevos casos',
            evidences: [
              `${evalResult.evalId} (Score ${evalResult.score})`,
              `Dispositivo: ${input.device}`,
              `Ubicación: ${input.location}`,
            ],
            followUp: [
              {
                date: ts,
                author: 'Odoo CRM (Auto)',
                text: `Caso abierto automáticamente por alerta crítica ${alertId}.`,
              },
            ],
            resolution: '',
            originType: 'Alerta preventiva',
          };
        }
      }

      setState((prev) => ({
        ...prev,
        transactions: [newTxn, ...prev.transactions],
        alerts: createdAlert ? [createdAlert, ...prev.alerts] : prev.alerts,
        cases: createdCase ? [createdCase, ...prev.cases] : prev.cases,
        auditLogs: [...newAudits, ...prev.auditLogs],
      }));

      if (evalResult.riskLevel === 'Alto') {
        addToast(
          `Alerta de Riesgo Alto · ${txnId}`,
          `Operación de ${formatMoney(input.amount)} retenida (${evalResult.score}/100). Caso ${createdCase?.id} abierto.`,
          'danger'
        );
      } else if (evalResult.riskLevel === 'Medio') {
        addToast(
          `Riesgo Medio · ${txnId}`,
          `Autenticación reforzada sugerida (${evalResult.score}/100). Alerta ${createdAlert?.id} registrada.`,
          'warning'
        );
      }

      return { txn: newTxn, alert: createdAlert, caseObj: createdCase };
    },
    [addToast]
  );

  const runOneSimStep = useCallback(() => {
    const scenario =
      SIM_SCENARIOS[Math.floor(Math.random() * SIM_SCENARIOS.length)];
    const jitter =
      scenario.amount > 100 ? Math.round((Math.random() - 0.5) * 40) : 0;
    const res = processNewTransaction(
      {
        ...scenario,
        amount: Math.max(5, scenario.amount + jitter),
      },
      'Simulador Tiempo Real'
    );
    setSimFeed((prev) =>
      [{ ...res.txn, scenarioLabel: scenario.label }, ...prev].slice(0, 25)
    );
    setSimCount((c) => c + 1);
  }, [processNewTransaction]);

  const simStepRef = useRef(runOneSimStep);
  useEffect(() => {
    simStepRef.current = runOneSimStep;
  }, [runOneSimStep]);

  useEffect(() => {
    if (!simRunning || simPaused) return;
    const timer = setInterval(() => {
      simStepRef.current();
    }, 2200);
    return () => clearInterval(timer);
  }, [simRunning, simPaused]);

  const updateAlert = (
    alertId: string,
    updates: Partial<FraudAlert>,
    auditNote: string
  ) => {
    const ts = new Date().toISOString();
    setState((prev) => {
      const target = prev.alerts.find((a) => a.id === alertId);
      if (!target) return prev;

      const updatedAlerts = prev.alerts.map((a) =>
        a.id !== alertId
          ? a
          : {
              ...a,
              ...updates,
              history: [...a.history, { date: ts, detail: auditNote }],
            }
      );

      const relatedTxn = prev.transactions.find((t) => t.id === target.txnId);
      const newAudit = {
        id: `AUD-${Math.floor(9100 + Math.random() * 8899)}`,
        txnId: target.txnId,
        evalId: relatedTxn?.evaluation.evalId || 'EVL-N/A',
        timestamp: ts,
        score: target.score,
        engineVersion: ENGINE_VERSION,
        action: `Alerta ${alertId} actualizada`,
        userResponsible: user?.name || 'Administrador',
        changes: auditNote,
        stateHistory: [target.status, updates.status || target.status],
      };

      return {
        ...prev,
        alerts: updatedAlerts,
        auditLogs: [newAudit, ...prev.auditLogs],
      };
    });
    addToast('Alerta actualizada', auditNote, 'success');
  };

  const moveCaseStage = (caseId: string, newStage: CaseStage) => {
    const ts = new Date().toISOString();
    setState((prev) => {
      const target = prev.cases.find((c) => c.id === caseId);
      if (!target || target.stage === newStage) return prev;

      const updatedCases = prev.cases.map((c) =>
        c.id !== caseId
          ? c
          : {
              ...c,
              stage: newStage,
              followUp: [
                ...c.followUp,
                {
                  date: ts,
                  author: user?.name || 'Analista',
                  text: `Movido de "${c.stage}" a "${newStage}".`,
                },
              ],
            }
      );

      const relatedTxn = prev.transactions.find((t) => t.id === target.txnId);
      const newAudit = {
        id: `AUD-${Math.floor(9100 + Math.random() * 8899)}`,
        txnId: target.txnId,
        evalId: relatedTxn?.evaluation.evalId || 'EVL-N/A',
        timestamp: ts,
        score: relatedTxn?.score ?? '-',
        engineVersion: ENGINE_VERSION,
        action: `Caso ${caseId} → ${newStage}`,
        userResponsible: user?.name || 'Analista',
        changes: `Cambio de etapa en CRM (${target.stage} → ${newStage})`,
        stateHistory: [target.stage, newStage],
      };

      return {
        ...prev,
        cases: updatedCases,
        auditLogs: [newAudit, ...prev.auditLogs],
      };
    });
  };

  const updateCaseDetails = (
    caseId: string,
    updates: Partial<FraudCase>,
    logText?: string
  ) => {
    const ts = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id !== caseId
          ? c
          : {
              ...c,
              ...updates,
              followUp: logText
                ? [
                    ...c.followUp,
                    {
                      date: ts,
                      author: user?.name || 'Analista',
                      text: logText,
                    },
                  ]
                : c.followUp,
            }
      ),
    }));
    addToast('Caso actualizado', `Cambios guardados en ${caseId}.`, 'success');
  };

  const createPostClaimCase = (data: {
    txnId: string;
    reason: string;
    priority: 'Alta' | 'Media' | 'Baja';
    assignedTo: string;
  }) => {
    const ts = new Date().toISOString();
    const txn = state.transactions.find((t) => t.id === data.txnId);
    if (!txn) return;
    const caseId = `CAS-${Math.floor(600 + Math.random() * 399)}`;

    const newCase: FraudCase = {
      id: caseId,
      txnId: txn.id,
      alertId: 'Reclamo posterior',
      userId: txn.userId,
      reason: data.reason,
      priority: data.priority,
      assignedTo: data.assignedTo,
      openedAt: ts,
      stage: 'Nuevos casos',
      evidences: [
        `Transacción ${txn.id} (${txn.status})`,
        `Monto: ${formatMoney(txn.amount)}`,
        'Ingreso independiente por canal de reclamos',
      ],
      followUp: [
        {
          date: ts,
          author: user?.name || 'Operador',
          text: 'Reclamo posterior registrado de manera independiente a la autorización.',
        },
      ],
      resolution: '',
      originType: 'Reclamo posterior',
    };

    const newAudit = {
      id: `AUD-${Math.floor(9100 + Math.random() * 8899)}`,
      txnId: txn.id,
      evalId: txn.evaluation.evalId,
      timestamp: ts,
      score: txn.score,
      engineVersion: ENGINE_VERSION,
      action: `Caso ${caseId} (Reclamo posterior)`,
      userResponsible: user?.name || 'Operador',
      changes: `Reclamo registrado sobre operación "${txn.status}": ${data.reason}`,
      stateHistory: [txn.status, 'Caso abierto en CRM'],
    };

    setState((prev) => ({
      ...prev,
      cases: [newCase, ...prev.cases],
      auditLogs: [newAudit, ...prev.auditLogs],
    }));
    setSelectedCase(newCase);
    addToast('Caso registrado', `${caseId} vinculado a ${txn.id}.`, 'success');
  };

  const pendingAlertsCount = useMemo(
    () =>
      state.alerts.filter(
        (a) => a.status === 'Pendiente' || a.status === 'En investigación'
      ).length,
    [state.alerts]
  );

  const openCasesCount = useMemo(
    () => state.cases.filter((c) => c.stage !== 'Cerrados').length,
    [state.cases]
  );

  const retainedCount = useMemo(
    () => state.transactions.filter((t) => t.status === 'Retenida').length,
    [state.transactions]
  );

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const navItems: {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard Principal', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transacciones', icon: ListFilter },
    { id: 'engine', label: 'Motor Predictivo', icon: Cpu },
    {
      id: 'alerts',
      label: 'Alertas Antifraude',
      icon: Bell,
      badge: pendingAlertsCount,
    },
    {
      id: 'cases',
      label: 'Gestión de Casos',
      icon: Kanban,
      badge: openCasesCount,
    },
    { id: 'simulator', label: 'Simulación en Vivo', icon: Activity },
    { id: 'reports', label: 'Reportes', icon: BarChart3 },
    { id: 'audit', label: 'Auditoría', icon: FileText },
    { id: 'kpis', label: 'Metas del Proyecto', icon: Target },
  ];

  const currentNav = navItems.find((n) => n.id === activeTab);

  return (
    <div className="min-h-screen flex bg-[#F7F5FA] text-slate-900">
      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-yape-900 text-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/12 flex items-center justify-center border border-white/15">
              <ShieldCheck className="w-5 h-5 text-yapeteal-400" />
            </div>
            <div>
              <div className="font-extrabold text-sm tracking-tight">YAPE GUARD</div>
              <div className="text-[11px] text-yape-200">Detección Antifraude</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden text-yape-200 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const IconComp = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-yape-900 font-bold'
                    : 'text-yape-100 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <IconComp className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-bold tabular-nums ${
                      active
                        ? 'bg-yape-700 text-white'
                        : 'bg-rose-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2.5">
          <div className="bg-white/10 rounded-lg p-3 text-xs">
            <div className="font-semibold text-white truncate">{user.name}</div>
            <div className="text-[11px] text-yape-200 truncate">{user.email}</div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleResetDemo}
              className="flex-1 py-2 px-2.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="py-2 px-3 bg-rose-500/20 hover:bg-rose-500/35 text-rose-100 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 truncate">
                <span>Yape Guard</span>
                <span className="text-slate-300 font-normal">/</span>
                <span className="text-yape-700 truncate">{currentNav?.label}</span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block truncate">
                Sistema predictivo de monitoreo y análisis transaccional · Simulación académica con datos ficticios
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {simRunning && (
              <button
                type="button"
                onClick={() => setActiveTab('simulator')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Activity className="w-3.5 h-3.5" />
                <span className="tabular-nums">
                  {simPaused ? 'Simulación pausada' : `Simulando (${simCount})`}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowNewTxnModal(true)}
              className="px-3.5 py-2 bg-yape-600 hover:bg-yape-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva transacción de prueba</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto print-full">
          {activeTab === 'dashboard' && (
            <DashboardView
              transactions={state.transactions}
              alerts={state.alerts}
              onInspectTxn={(t) => {
                setSelectedTxnForInspect(t);
                setActiveTab('engine');
              }}
              onOpenSimulator={() => setActiveTab('simulator')}
              onNewTxn={() => setShowNewTxnModal(true)}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView
              transactions={state.transactions}
              onNewTxn={() => setShowNewTxnModal(true)}
              onInspectTxn={(t) => {
                setSelectedTxnForInspect(t);
                setActiveTab('engine');
              }}
              onOpenPostClaim={() => setShowNewClaimModal(true)}
            />
          )}

          {activeTab === 'engine' && (
            <PredictiveEngineView
              transactions={state.transactions}
              selectedTxn={selectedTxnForInspect}
              onSelectTxn={setSelectedTxnForInspect}
              onRunTestTxn={(input) => {
                const res = processNewTransaction(
                  input,
                  'Laboratorio Motor Predictivo'
                );
                setSelectedTxnForInspect(res.txn);
              }}
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsView
              alerts={state.alerts}
              selectedAlert={selectedAlert}
              onSelectAlert={setSelectedAlert}
              onUpdateAlert={updateAlert}
              onCreateCaseFromAlert={(alertObj) => {
                const existing = state.cases.find(
                  (c) => c.alertId === alertObj.id
                );
                if (existing) {
                  setSelectedCase(existing);
                  setActiveTab('cases');
                  return;
                }
                const ts = new Date().toISOString();
                const caseId = `CAS-${Math.floor(600 + Math.random() * 399)}`;
                const newCase: FraudCase = {
                  id: caseId,
                  txnId: alertObj.txnId,
                  alertId: alertObj.id,
                  userId: alertObj.userId,
                  reason: alertObj.reason,
                  priority: alertObj.priority === 'Crítica' ? 'Alta' : 'Media',
                  assignedTo:
                    alertObj.assignedTo === 'Sin asignar'
                      ? ANALYSTS[1]
                      : alertObj.assignedTo,
                  openedAt: ts,
                  stage: 'Nuevos casos',
                  evidences: [
                    `Alerta ${alertObj.id} (Score ${alertObj.score})`,
                    `Transacción ${alertObj.txnId}`,
                  ],
                  followUp: [
                    {
                      date: ts,
                      author: user.name,
                      text: `Caso escalado manualmente desde ${alertObj.id}.`,
                    },
                  ],
                  resolution: '',
                  originType: 'Alerta preventiva',
                };
                setState((prev) => ({
                  ...prev,
                  cases: [newCase, ...prev.cases],
                }));
                setSelectedCase(newCase);
                setActiveTab('cases');
                addToast(
                  'Caso creado en CRM',
                  `${caseId} abierto desde alerta ${alertObj.id}.`,
                  'success'
                );
              }}
            />
          )}

          {activeTab === 'cases' && (
            <CasesKanbanView
              cases={state.cases}
              selectedCase={selectedCase}
              onSelectCase={setSelectedCase}
              onMoveStage={moveCaseStage}
              onUpdateCase={updateCaseDetails}
              onOpenNewClaim={() => setShowNewClaimModal(true)}
            />
          )}

          {activeTab === 'simulator' && (
            <SimulatorView
              simRunning={simRunning}
              simPaused={simPaused}
              simFeed={simFeed}
              simCount={simCount}
              totalSystemTxns={state.transactions.length}
              retainedCount={retainedCount}
              pendingAlertsCount={pendingAlertsCount}
              onStart={() => {
                setSimRunning(true);
                setSimPaused(false);
                runOneSimStep();
              }}
              onPause={() => setSimPaused(true)}
              onResume={() => setSimPaused(false)}
              onReset={() => {
                setSimRunning(false);
                setSimPaused(false);
                setSimFeed([]);
                setSimCount(0);
              }}
              onTriggerSingle={runOneSimStep}
              onInspectTxn={(t) => {
                setSelectedTxnForInspect(t);
                setActiveTab('engine');
              }}
            />
          )}

          {activeTab === 'reports' && <ReportsView state={state} />}

          {activeTab === 'audit' && (
            <AuditView
              auditLogs={state.auditLogs}
              transactions={state.transactions}
              alerts={state.alerts}
              cases={state.cases}
            />
          )}

          {activeTab === 'kpis' && <AcademicGoalsView />}
        </main>
      </div>

      {/* Modales */}
      {showNewTxnModal && (
        <NewTransactionModal
          onClose={() => setShowNewTxnModal(false)}
          onSubmit={(form) => {
            const res = processNewTransaction(form, 'Formulario de Prueba');
            setShowNewTxnModal(false);
            setSelectedTxnForInspect(res.txn);
            setActiveTab('engine');
          }}
        />
      )}

      {showNewClaimModal && (
        <NewClaimModal
          transactions={state.transactions}
          onClose={() => setShowNewClaimModal(false)}
          onSubmit={(data) => {
            createPostClaimCase(data);
            setShowNewClaimModal(false);
            setActiveTab('cases');
          }}
        />
      )}

      {/* Notificaciones Toast */}
      <div className="no-print fixed bottom-4 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto animate-slide-in rounded-xl shadow-lg border p-3.5 flex items-start gap-3 bg-white ${
              t.tone === 'danger'
                ? 'border-rose-300'
                : t.tone === 'warning'
                ? 'border-amber-300'
                : t.tone === 'success'
                ? 'border-emerald-300'
                : 'border-slate-200'
            }`}
          >
            <div
              className={`p-1.5 rounded-lg shrink-0 ${
                t.tone === 'danger'
                  ? 'bg-rose-100 text-rose-700'
                  : t.tone === 'warning'
                  ? 'bg-amber-100 text-amber-700'
                  : t.tone === 'success'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-yape-100 text-yape-700'
              }`}
            >
              {t.tone === 'danger' ? (
                <ShieldAlert className="w-4 h-4" />
              ) : t.tone === 'warning' ? (
                <AlertTriangle className="w-4 h-4" />
              ) : (
                <Info className="w-4 h-4" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-900">{t.title}</div>
              <div className="text-xs text-slate-600 mt-0.5 leading-snug">
                {t.message}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setToasts((prev) => prev.filter((x) => x.id !== t.id))
              }
              className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
