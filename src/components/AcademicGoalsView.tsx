import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const AcademicGoalsView: React.FC = () => {
  const goals = [
    {
      fce: 'FCE 2 · Tiempo casi real',
      title: 'Latencia p99 de evaluación',
      target: '< 200 ms',
      desc: 'Tiempo de respuesta del evaluador predictivo dentro del flujo de autorización sin degradar la experiencia de pago móvil.',
    },
    {
      fce: 'FCE 4 · Resiliencia operativa',
      title: 'Disponibilidad objetivo',
      target: '99,99 %',
      desc: 'Continuidad operativa ante picos transaccionales (quincenas, campañas comerciales o fines de semana).',
    },
    {
      fce: 'FCE 4 · Escalabilidad',
      title: 'Capacidad objetivo',
      target: 'Hasta 5,000 tx/s',
      desc: 'Escalamiento horizontal del evaluador y mensajería duradera desacoplada del sistema de gestión de casos.',
    },
    {
      fce: 'FCE 1 · Precisión analítica',
      title: 'Tasa de falsos positivos',
      target: '< 2 %',
      desc: 'Control estricto de fricción innecesaria sobre operaciones legítimas para proteger la confianza y retención del usuario.',
    },
    {
      fce: 'FCE 1 · Precisión analítica',
      title: 'AUC-ROC objetivo',
      target: '> 0,92',
      desc: 'Capacidad discriminativa esperada al entrenar y validar el clasificador supervisado en modo sombra y piloto controlado.',
    },
    {
      fce: 'FCE 3 · Eficiencia operativa',
      title: 'Automatización de decisiones',
      target: '80 %',
      desc: 'Resolución automatizada de decisiones elegibles, reservando el análisis manual para alertas de mayor complejidad.',
    },
    {
      fce: 'FCE 3 · Sostenibilidad',
      title: 'Reducción del costo operativo',
      target: '-40 % a 12 meses',
      desc: 'Disminución del costo operativo promedio por caso atendido tras doce meses de despliegue y optimización.',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Metas académicas del proyecto de investigación:</strong> Los indicadores presentados a continuación corresponden a los objetivos propuestos en el diseño de la arquitectura del proyecto universitario y <strong>no representan mediciones reales en producción</strong> de este prototipo de demostración.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {goals.map((g, idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col justify-between"
          >
            <div>
              <div className="text-[11px] font-semibold text-yape-700">{g.fce}</div>
              <h3 className="text-sm font-bold text-slate-900 mt-1">{g.title}</h3>
              <div className="text-3xl font-extrabold font-mono text-yape-700 mt-2.5 tabular-nums">
                {g.target}
              </div>
              <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">{g.desc}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
              Objetivo académico · Validación proyectada en piloto
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h3 className="text-sm font-bold text-slate-900 mb-4">
          Arquitectura Funcional Propuesta en el Proyecto
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-center text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-900">1. Canal Móvil</div>
            <div className="text-[11px] text-slate-600 mt-1">
              Inicia transacción y recibe decisión o validación reforzada
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-900">2. Servicio Transaccional</div>
            <div className="text-[11px] text-slate-600 mt-1">
              Orquesta autorización y política de respaldo operativa
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-yape-50 border border-yape-200">
            <div className="font-bold text-yape-800">3. Evaluador Híbrido</div>
            <div className="text-[11px] text-yape-700 mt-1">
              Reglas + Detección de anomalías + Scoring supervisado
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-teal-50 border border-teal-200">
            <div className="font-bold text-teal-900">4. Mensajería / Integrador</div>
            <div className="text-[11px] text-teal-800 mt-1">
              Publicación asíncrona de alertas y trazabilidad duradera
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-900 text-white">
            <div className="font-bold">5. Odoo CRM</div>
            <div className="text-[11px] text-slate-300 mt-1">
              Gestión independiente de alertas, reclamos y resolución
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
