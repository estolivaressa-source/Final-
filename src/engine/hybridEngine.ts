import type {
  AlertPriority,
  AlertStatus,
  AppDataState,
  AuditLog,
  CaseStage,
  EvaluationFactor,
  EvaluationResult,
  FraudAlert,
  FraudCase,
  OperationType,
  RiskLevel,
  Transaction,
  TransactionInput,
  TransactionStatus,
} from '../types/fraud';

export interface PseudoUserProfile {
  id: string;
  alias: string;
  avgAmount: number;
  usualDevice: string;
  usualLocation: string;
}

export const PSEUDO_USERS: PseudoUserProfile[] = [
  {
    id: 'USR-7821',
    alias: 'Perfil Común A',
    avgAmount: 35,
    usualDevice: 'Samsung Galaxy A54 (Android)',
    usualLocation: 'Lima - Los Olivos',
  },
  {
    id: 'USR-4410',
    alias: 'Perfil Comercio B',
    avgAmount: 180,
    usualDevice: 'iPhone 14 (iOS)',
    usualLocation: 'Lima - Miraflores',
  },
  {
    id: 'USR-9034',
    alias: 'Perfil Universitario C',
    avgAmount: 22,
    usualDevice: 'Xiaomi Redmi Note 12',
    usualLocation: 'Lima - San Martín de Porres',
  },
  {
    id: 'USR-1182',
    alias: 'Perfil Emprendedor D',
    avgAmount: 240,
    usualDevice: 'Motorola Edge 40',
    usualLocation: 'Arequipa - Cercado',
  },
  {
    id: 'USR-5529',
    alias: 'Perfil Frecuente E',
    avgAmount: 65,
    usualDevice: 'Samsung S23 (Android)',
    usualLocation: 'Trujillo - Víctor Larco',
  },
  {
    id: 'USR-6640',
    alias: 'Perfil Estándar F',
    avgAmount: 45,
    usualDevice: 'iPhone 13 (iOS)',
    usualLocation: 'Lima - Surco',
  },
];

export const ANALYSTS: string[] = [
  'Equipo Antifraude - Turno A',
  'L. Beltrán (Analista Riesgos)',
  'E. Castillo (Especialista Fraude)',
  'M. Cóndor (Supervisor Antifraude)',
  'E. Olivares (Operaciones TI)',
];

export const ENGINE_VERSION = 'Motor Híbrido Simulado (Reglas + Anomalías + Scoring)';

/**
 * Simulación funcional de un motor predictivo híbrido que combina:
 * A) Reglas de negocio
 * B) Detección estadística de anomalías
 * C) Simulación de clasificación supervisada (ponderación logística simulada)
 */
export function evaluateTransactionHybrid(
  input: TransactionInput,
  existingEvalId?: string
): EvaluationResult {
  const userProfile = PSEUDO_USERS.find((u) => u.id === input.userId) || {
    id: input.userId,
    alias: 'Perfil Genérico',
    avgAmount: 50,
    usualDevice: input.device,
    usualLocation: input.location,
  };

  const amount = Number(input.amount) || 0;
  const recentOps = Number(input.recentOps) || 0;
  const isNewDevice = input.device !== userProfile.usualDevice;
  const isUnusualLocation = input.location !== userProfile.usualLocation;
  const isRepetitive = input.behavior === 'Operaciones repetitivas';
  const isUnusualBehavior =
    input.behavior === 'Horario inusual / Madrugada' ||
    input.behavior === 'Desviación abrupta del historial';

  const factors: EvaluationFactor[] = [];
  let ruleScore = 0;
  let anomalyScore = 0;
  let anomalyType = 'Comportamiento normal';

  // A. Reglas de negocio
  if (amount >= 2000) {
    ruleScore += 34;
    factors.push({
      layer: 'Regla de negocio',
      label: 'Monto inusualmente elevado (>= S/ 2,000)',
      impact: 34,
      detail: `Operación de S/ ${amount.toFixed(2)} excede el umbral crítico de transferencia.`,
    });
    anomalyType = 'Monto atípico elevado';
  } else if (amount >= 800) {
    ruleScore += 20;
    factors.push({
      layer: 'Regla de negocio',
      label: 'Monto elevado (>= S/ 800)',
      impact: 20,
      detail: `Operación de S/ ${amount.toFixed(2)} requiere validación adicional.`,
    });
    anomalyType = 'Monto atípico elevado';
  } else if (amount > userProfile.avgAmount * 4) {
    ruleScore += 15;
    factors.push({
      layer: 'Regla de negocio',
      label: 'Supera 4 veces el ticket promedio',
      impact: 15,
      detail: `Promedio habitual del usuario ${userProfile.id}: S/ ${userProfile.avgAmount.toFixed(2)}.`,
    });
    anomalyType = 'Desviación de ticket';
  }

  if (recentOps >= 6) {
    ruleScore += 26;
    factors.push({
      layer: 'Regla de negocio',
      label: 'Ráfaga de transacciones en periodo corto',
      impact: 26,
      detail: `${recentOps} operaciones consecutivas en ventana de 10 minutos.`,
    });
    if (anomalyType === 'Comportamiento normal') anomalyType = 'Frecuencia inusual';
  } else if (recentOps >= 3) {
    ruleScore += 14;
    factors.push({
      layer: 'Regla de negocio',
      label: 'Frecuencia reciente moderada',
      impact: 14,
      detail: `${recentOps} operaciones recientes registradas.`,
    });
    if (anomalyType === 'Comportamiento normal') anomalyType = 'Frecuencia inusual';
  }

  if (isNewDevice) {
    ruleScore += 22;
    factors.push({
      layer: 'Regla de negocio',
      label: 'Cambio inusual de dispositivo',
      impact: 22,
      detail: `Dispositivo "${input.device}" difiere del habitual (${userProfile.usualDevice}).`,
    });
    if (anomalyType === 'Comportamiento normal') anomalyType = 'Cambio de dispositivo';
  }

  if (isRepetitive) {
    ruleScore += 20;
    factors.push({
      layer: 'Regla de negocio',
      label: 'Patrón de operaciones repetitivas',
      impact: 20,
      detail: 'Secuencia reiterada en monto o frecuencia en un lapso breve.',
    });
    anomalyType = 'Patrón repetitivo';
  }

  // B. Detección de anomalías
  const zApprox = (amount - userProfile.avgAmount) / Math.max(userProfile.avgAmount * 0.5, 25);
  if (zApprox > 3.5) {
    const zImpact = Math.min(18, Math.round(zApprox * 1.4));
    anomalyScore += zImpact;
    factors.push({
      layer: 'Detección de anomalías',
      label: 'Desviación estadística frente al historial',
      impact: zImpact,
      detail: `Distancia estadística significativa respecto al comportamiento habitual de ${userProfile.id}.`,
    });
  }

  if (isUnusualLocation) {
    anomalyScore += 10;
    factors.push({
      layer: 'Detección de anomalías',
      label: 'Ubicación de referencia atípica',
      impact: 10,
      detail: `Ubicación "${input.location}" distinta a zona habitual (${userProfile.usualLocation}).`,
    });
  }

  if (isUnusualBehavior) {
    anomalyScore += 14;
    factors.push({
      layer: 'Detección de anomalías',
      label: 'Comportamiento fuera de patrón habitual',
      impact: 14,
      detail: `Señal contextual registrada: ${input.behavior}.`,
    });
    if (anomalyType === 'Comportamiento normal') anomalyType = 'Desviación de historial';
  }

  if (isNewDevice && amount >= 600 && recentOps >= 3) {
    anomalyScore += 12;
    factors.push({
      layer: 'Detección de anomalías',
      label: 'Combinación sospechosa multivariable',
      impact: 12,
      detail: 'Coincidencia simultánea de nuevo dispositivo, monto alto y alta frecuencia.',
    });
  }

  // C. Simulación de clasificador supervisado (función logística ponderada simulada)
  const fAmount = Math.min(1, amount / 3000);
  const fFreq = Math.min(1, recentOps / 8);
  const fDevice = isNewDevice ? 1 : 0;
  const fBehavior = isRepetitive || isUnusualBehavior ? 1 : 0;
  const fLoc = isUnusualLocation ? 1 : 0;

  const linearZ = -2.4 + 2.3 * fAmount + 1.7 * fFreq + 1.45 * fDevice + 1.25 * fBehavior + 0.75 * fLoc;
  const mlProb = 1 / (1 + Math.exp(-linearZ));
  const mlScoreComponent = Math.round(mlProb * 28);

  if (mlScoreComponent >= 12) {
    factors.push({
      layer: 'Modelo supervisado (simulado)',
      label: `Probabilidad simulada de fraude (${Math.round(mlProb * 100)}%)`,
      impact: mlScoreComponent,
      detail: 'Ponderación logística simulada sobre monto, frecuencia, dispositivo y contexto.',
    });
  } else {
    factors.push({
      layer: 'Modelo supervisado (simulado)',
      label: `Baja probabilidad simulada (${Math.round(mlProb * 100)}%)`,
      impact: Math.max(2, Math.round(mlScoreComponent / 2)),
      detail: 'Operación consistente con transacciones legítimas de referencia.',
    });
  }

  const rawTotal =
    ruleScore +
    anomalyScore +
    (mlScoreComponent >= 12
      ? Math.round(mlScoreComponent * 0.45)
      : Math.max(4, Math.round(mlScoreComponent * 0.5)));

  const score = Math.max(3, Math.min(99, rawTotal));

  let riskLevel: RiskLevel = 'Bajo';
  let recommendation = 'Aprobar la operación y registrar el resultado.';
  let operationStatus: TransactionStatus = 'Aprobada';

  if (score >= 70) {
    riskLevel = 'Alto';
    recommendation =
      'Retener preventivamente la operación y generar una alerta para revisión del equipo antifraude.';
    operationStatus = 'Retenida';
  } else if (score >= 30) {
    riskLevel = 'Medio';
    recommendation = 'Solicitar autenticación reforzada y validación adicional.';
    operationStatus = 'Autenticación reforzada';
  }

  let explanation = '';
  if (riskLevel === 'Bajo') {
    explanation = `La operación de S/ ${amount.toFixed(2)} desde ${input.device} mantiene coherencia con el historial habitual de ${input.userId}. No se observan señales críticas de fraude.`;
  } else if (riskLevel === 'Medio') {
    const topLabels = factors
      .filter((f) => f.impact >= 10)
      .map((f) => f.label.toLowerCase())
      .slice(0, 2)
      .join(' y ');
    explanation = `Se detectó riesgo moderado debido a ${topLabels || 'variación contextual'}. Se recomienda solicitar autenticación reforzada.`;
  } else {
    const topLabels = factors
      .filter((f) => f.impact >= 14)
      .map((f) => f.label.toLowerCase())
      .slice(0, 3)
      .join(', ');
    explanation = `Operación altamente sospechosa (puntaje ${score}/100): combina ${topLabels}. Se aplica retención preventiva y se genera alerta automática.`;
  }

  return {
    evalId: existingEvalId || `EVL-${Math.floor(10000 + Math.random() * 89999)}`,
    score,
    riskLevel,
    recommendation,
    operationStatus,
    factors,
    explanation,
    anomalyType,
    mlProbabilitySim: Math.round(mlProb * 100),
    engineVersion: ENGINE_VERSION,
    simulatedLatencyMs: Math.floor(38 + Math.random() * 64),
    evaluatedAt: input.timestamp || new Date().toISOString(),
  };
}

interface SeedEntry {
  id: string;
  userId: string;
  offset: number;
  amount: number;
  type: OperationType;
  device: string;
  recentOps: number;
  behavior: string;
  location: string;
  forceAlertStatus?: AlertStatus;
  forceCaseStage?: CaseStage;
  forceResolution?: string;
  postClaim?: boolean;
}

export function createInitialState(): AppDataState {
  const now = Date.now();
  const hour = 3600 * 1000;
  const day = 24 * hour;

  const rawSeeds: SeedEntry[] = [
    {
      id: 'TXN-8401',
      userId: 'USR-7821',
      offset: 6 * day + 4 * hour,
      amount: 15.0,
      type: 'Yapeo',
      device: 'Samsung Galaxy A54 (Android)',
      recentOps: 1,
      behavior: 'Habitual',
      location: 'Lima - Los Olivos',
    },
    {
      id: 'TXN-8402',
      userId: 'USR-4410',
      offset: 6 * day + 1 * hour,
      amount: 3500.0,
      type: 'Yapeo',
      device: 'Dispositivo desconocido (Emulador)',
      recentOps: 5,
      behavior: 'Desviación abrupta del historial',
      location: 'Ubicación anómala / IP externa',
      forceAlertStatus: 'Confirmado como fraude',
      forceCaseStage: 'Resueltos',
      forceResolution: 'Bloqueo preventivo confirmado. Suplantación de cuenta mitigada.',
    },
    {
      id: 'TXN-8403',
      userId: 'USR-9034',
      offset: 5 * day + 6 * hour,
      amount: 42.5,
      type: 'QR',
      device: 'Xiaomi Redmi Note 12',
      recentOps: 1,
      behavior: 'Habitual',
      location: 'Lima - San Martín de Porres',
    },
    {
      id: 'TXN-8404',
      userId: 'USR-1182',
      offset: 5 * day + 2 * hour,
      amount: 780.0,
      type: 'Pago',
      device: 'iPhone 15 Pro (Nuevo)',
      recentOps: 2,
      behavior: 'Habitual',
      location: 'Arequipa - Cercado',
      forceAlertStatus: 'Operación legítima',
      forceCaseStage: 'Cerrados',
      forceResolution: 'Falso positivo validado: titular confirmó renovación de equipo.',
    },
    {
      id: 'TXN-8405',
      userId: 'USR-5529',
      offset: 4 * day + 5 * hour,
      amount: 50.0,
      type: 'Yapeo',
      device: 'Samsung S23 (Android)',
      recentOps: 1,
      behavior: 'Habitual',
      location: 'Trujillo - Víctor Larco',
    },
    {
      id: 'TXN-8406',
      userId: 'USR-6640',
      offset: 4 * day + 1 * hour,
      amount: 1850.0,
      type: 'Yapeo',
      device: 'Dispositivo Android no reconocido',
      recentOps: 7,
      behavior: 'Operaciones repetitivas',
      location: 'Lima - Centro',
      forceAlertStatus: 'Confirmado como fraude',
      forceCaseStage: 'En investigación',
    },
    {
      id: 'TXN-8407',
      userId: 'USR-7821',
      offset: 3 * day + 7 * hour,
      amount: 28.0,
      type: 'QR',
      device: 'Samsung Galaxy A54 (Android)',
      recentOps: 2,
      behavior: 'Habitual',
      location: 'Lima - Los Olivos',
    },
    {
      id: 'TXN-8408',
      userId: 'USR-9034',
      offset: 3 * day + 3 * hour,
      amount: 490.0,
      type: 'Yapeo',
      device: 'Xiaomi Redmi Note 12',
      recentOps: 6,
      behavior: 'Operaciones repetitivas',
      location: 'Lima - San Martín de Porres',
      forceAlertStatus: 'En investigación',
      forceCaseStage: 'En revisión',
    },
    {
      id: 'TXN-8409',
      userId: 'USR-4410',
      offset: 2 * day + 5 * hour,
      amount: 165.0,
      type: 'Pago',
      device: 'iPhone 14 (iOS)',
      recentOps: 1,
      behavior: 'Habitual',
      location: 'Lima - Miraflores',
    },
    {
      id: 'TXN-8410',
      userId: 'USR-5529',
      offset: 2 * day + 2 * hour,
      amount: 2600.0,
      type: 'Yapeo',
      device: 'Dispositivo Android no reconocido',
      recentOps: 4,
      behavior: 'Horario inusual / Madrugada',
      location: 'Ubicación anómala / IP externa',
      forceAlertStatus: 'Pendiente',
      forceCaseStage: 'Nuevos casos',
    },
    {
      id: 'TXN-8411',
      userId: 'USR-6640',
      offset: 1 * day + 4 * hour,
      amount: 35.0,
      type: 'QR',
      device: 'iPhone 13 (iOS)',
      recentOps: 1,
      behavior: 'Habitual',
      location: 'Lima - Surco',
      postClaim: true,
    },
    {
      id: 'TXN-8412',
      userId: 'USR-1182',
      offset: 1 * day + 1 * hour,
      amount: 950.0,
      type: 'Pago',
      device: 'Motorola Edge 40',
      recentOps: 4,
      behavior: 'Horario inusual / Madrugada',
      location: 'Arequipa - Cercado',
      forceAlertStatus: 'Pendiente',
    },
    {
      id: 'TXN-8413',
      userId: 'USR-7821',
      offset: 4 * hour,
      amount: 19.9,
      type: 'QR',
      device: 'Samsung Galaxy A54 (Android)',
      recentOps: 1,
      behavior: 'Habitual',
      location: 'Lima - Los Olivos',
    },
    {
      id: 'TXN-8414',
      userId: 'USR-9034',
      offset: 1 * hour,
      amount: 2950.0,
      type: 'Yapeo',
      device: 'Dispositivo desconocido (Emulador)',
      recentOps: 6,
      behavior: 'Operaciones repetitivas',
      location: 'Ubicación anómala / IP externa',
      forceAlertStatus: 'Pendiente',
      forceCaseStage: 'Nuevos casos',
    },
  ];

  const transactions: Transaction[] = [];
  const alerts: FraudAlert[] = [];
  const cases: FraudCase[] = [];
  const auditLogs: AuditLog[] = [];

  rawSeeds.forEach((seed, idx) => {
    const ts = new Date(now - seed.offset).toISOString();
    const evalResult = evaluateTransactionHybrid(
      { ...seed, timestamp: ts },
      `EVL-${10401 + idx}`
    );

    const txn: Transaction = {
      id: seed.id,
      userId: seed.userId,
      timestamp: ts,
      amount: seed.amount,
      type: seed.type,
      device: seed.device,
      recentOps: seed.recentOps,
      behavior: seed.behavior,
      location: seed.location,
      score: evalResult.score,
      riskLevel: evalResult.riskLevel,
      status: evalResult.operationStatus,
      evaluation: evalResult,
    };
    transactions.push(txn);

    auditLogs.push({
      id: `AUD-${9001 + auditLogs.length}`,
      txnId: txn.id,
      evalId: evalResult.evalId,
      timestamp: ts,
      score: evalResult.score,
      engineVersion: evalResult.engineVersion,
      action: evalResult.operationStatus,
      userResponsible: 'Servicio Transaccional (Auto)',
      changes: `Evaluación predictiva ejecutada (${evalResult.riskLevel} · ${evalResult.score}/100)`,
      stateHistory: ['Solicitud recibida', `Evaluada (${evalResult.riskLevel})`, evalResult.operationStatus],
    });

    if (evalResult.riskLevel !== 'Bajo') {
      const alertId = `ALT-${3100 + alerts.length + 1}`;
      const alertStatus: AlertStatus = seed.forceAlertStatus || 'Pendiente';
      const priority: AlertPriority = evalResult.riskLevel === 'Alto' ? 'Crítica' : 'Media';
      const mainReason = evalResult.factors[0]?.label || 'Anomalía detectada';

      const alertObj: FraudAlert = {
        id: alertId,
        txnId: txn.id,
        userId: txn.userId,
        amount: txn.amount,
        score: evalResult.score,
        reason: mainReason,
        timestamp: ts,
        priority,
        status: alertStatus,
        assignedTo:
          alertStatus === 'Pendiente'
            ? 'Sin asignar'
            : ANALYSTS[(idx % (ANALYSTS.length - 1)) + 1],
        notes:
          alertStatus === 'Confirmado como fraude'
            ? [
                'Se verificó acceso no autorizado y patrones repetitivos.',
                'Operación contenida antes de liquidación.',
              ]
            : alertStatus === 'Operación legítima'
            ? ['Cliente validó la operación por canal de verificación.']
            : ['Alerta encolada automáticamente por el integrador de eventos.'],
        history: [
          { date: ts, detail: `Alerta creada automáticamente (Puntaje ${evalResult.score})` },
          ...(alertStatus !== 'Pendiente'
            ? [
                {
                  date: new Date(new Date(ts).getTime() + 1800000).toISOString(),
                  detail: `Estado actualizado a "${alertStatus}"`,
                },
              ]
            : []),
        ],
      };
      alerts.push(alertObj);

      auditLogs.push({
        id: `AUD-${9001 + auditLogs.length}`,
        txnId: txn.id,
        evalId: evalResult.evalId,
        timestamp: ts,
        score: evalResult.score,
        engineVersion: evalResult.engineVersion,
        action: `Alerta ${alertId} generada`,
        userResponsible: 'Integrador de Eventos (Auto)',
        changes: `Evento asíncrono encolado con prioridad ${priority}`,
        stateHistory: ['Evento publicado', 'Deduplicado', `Alerta ${alertStatus}`],
      });

      if (seed.forceCaseStage) {
        const caseId = `CAS-${501 + cases.length}`;
        cases.push({
          id: caseId,
          txnId: txn.id,
          alertId,
          userId: txn.userId,
          reason: mainReason,
          priority: priority === 'Crítica' ? 'Alta' : 'Media',
          assignedTo: ANALYSTS[(idx % (ANALYSTS.length - 1)) + 1],
          openedAt: ts,
          stage: seed.forceCaseStage,
          evidences: [
            `${evalResult.evalId} (Score ${evalResult.score})`,
            `Dispositivo: ${txn.device}`,
            `Ubicación ref.: ${txn.location}`,
          ],
          followUp: [
            { date: ts, author: 'Odoo CRM (Auto)', text: `Caso aperturado desde alerta ${alertId}.` },
            {
              date: new Date(new Date(ts).getTime() + 3600000).toISOString(),
              author: ANALYSTS[1],
              text: `Clasificado en etapa "${seed.forceCaseStage}".`,
            },
          ],
          resolution: seed.forceResolution || '',
          originType: 'Alerta preventiva',
        });
      }
    }

    if (seed.postClaim) {
      const caseId = `CAS-${501 + cases.length}`;
      cases.push({
        id: caseId,
        txnId: txn.id,
        alertId: 'Reclamo directo',
        userId: txn.userId,
        reason: 'Reclamo posterior por ingeniería social (operación originalmente aprobada)',
        priority: 'Alta',
        assignedTo: 'L. Beltrán (Analista Riesgos)',
        openedAt: new Date(new Date(ts).getTime() + 7200000).toISOString(),
        stage: 'En investigación',
        evidences: [
          'Reporte desde Canal de Atención',
          `Transacción aprobada ${txn.id}`,
          'Captura referencial de contacto sospechoso',
        ],
        followUp: [
          {
            date: new Date(new Date(ts).getTime() + 7200000).toISOString(),
            author: 'Canal de Atención',
            text: 'Usuario reportó operación no reconocida 2 horas después de la aprobación.',
          },
        ],
        resolution: '',
        originType: 'Reclamo posterior',
      });
    }
  });

  return {
    transactions: transactions.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ),
    alerts: alerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    cases,
    auditLogs: auditLogs.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ),
  };
}
