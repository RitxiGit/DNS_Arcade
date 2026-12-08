import React from 'react';
import {
  Printer,
  RotateCcw,
  Award,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Monitor,
  Trophy,
} from 'lucide-react';
import {
  FinalResultSummary,
  PhaseKey,
  WorldId,
} from '../types/game';
import { WORLD_THEMES } from '../data/campaignData';
import {
  LAB_MULTIPLIER,
  formatClockTime,
  formatDurationMmSs,
  getNetActiveDurationMs,
} from '../utils/telemetry';

interface SummaryReportViewProps {
  summary: FinalResultSummary;
  onRestartSession: () => void;
  onBackToLobby: () => void;
}

const PHASE_LABELS: Record<PhaseKey, string> = {
  world_1: 'Mundo 1 · Glitch, HOSTS y Resolutor',
  world_2: 'Mundo 2 · Zonas, SOA y Registros RR',
  world_3: 'Mundo 3 · IIS Host Headers y Caché CMD',
  world_4: 'Mundo 4 · Failover, AXFR y Seguridad',
  arena: 'Arena Final · Duelo de Supervivencia',
};

const TOP3_TITLES: Record<number, { title: string; tier: string; colorHex: string; borderClass: string }> = {
  1: {
    title: '1º Arquitecto Maestro DNS',
    tier: 'ORO',
    colorHex: '#FACC15',
    borderClass: 'border-amber-400 print-diploma-gold',
  },
  2: {
    title: '2º Especialista Alta Disponibilidad',
    tier: 'PLATA',
    colorHex: '#E2E8F0',
    borderClass: 'border-slate-300 print-diploma-silver',
  },
  3: {
    title: '3º Ingeniero Resolutor',
    tier: 'BRONCE',
    colorHex: '#FB923C',
    borderClass: 'border-orange-400 print-diploma-bronze',
  },
};

export const SummaryReportView: React.FC<SummaryReportViewProps> = ({
  summary,
  onRestartSession,
  onBackToLobby,
}) => {
  const {
    studentName,
    modeUsed,
    durationMode,
    totalScore,
    podiumRank,
    participants,
    worldStats,
    telemetry,
    verificationCode,
    completedAtIso,
  } = summary;

  const isTop3 = podiumRank >= 1 && podiumRank <= 3;
  const medalMeta = TOP3_TITLES[podiumRank] ?? {
    title: 'Especialista DNS en Formación',
    tier: 'PARTICIPACIÓN',
    colorHex: '#38BDF8',
    borderClass: 'border-sky-400',
  };

  const netActiveMs = getNetActiveDurationMs(telemetry);
  const estimatedLabMs = Math.round(netActiveMs * LAB_MULTIPLIER);
  const endMs = telemetry.sessionEndMs ?? Date.now();
  const formattedDate = new Date(completedAtIso).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  // Identify bottleneck world (longest duration or most errors)
  const phaseKeys: PhaseKey[] = ['world_1', 'world_2', 'world_3', 'world_4', 'arena'];
  let slowestPhase: PhaseKey = 'world_1';
  let slowestMs = -1;
  phaseKeys.forEach((pk) => {
    if (telemetry.phaseDurationsMs[pk] > slowestMs) {
      slowestMs = telemetry.phaseDurationsMs[pk];
      slowestPhase = pk;
    }
  });

  let mostErrorsWorld: WorldId | null = null;
  let maxErrors = 0;
  ([1, 2, 3, 4] as WorldId[]).forEach((wId) => {
    if (worldStats[wId].errors > maxErrors) {
      maxErrors = worldStats[wId].errors;
      mostErrorsWorld = wId;
    }
  });

  const handlePrint = () => {
    window.print();
  };

  const topThree = participants.slice(0, 3);

  return (
    <main className="max-w-[1200px] mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* Top Action Bar (Hidden on Print) */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <p className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
            Vista 4 · Resultados Finales y Certificación
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Podio Arcade e Informe Oficial
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToLobby}
            className="arcade-btn min-h-[48px] px-4 py-2 rounded-xl border-2 border-slate-600 bg-slate-900 hover:bg-slate-800 text-slate-100 text-sm font-bold"
          >
            Volver al Lobby
          </button>

          <button
            type="button"
            onClick={onRestartSession}
            className="arcade-btn min-h-[48px] px-4 py-2 rounded-xl border-2 border-sky-500 bg-slate-900 hover:bg-slate-800 text-sky-200 text-sm font-bold flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Nueva Partida</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="arcade-btn min-h-[52px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm border-2 border-emerald-200 shadow-[0_4px_0_0_#047857] flex items-center gap-2"
          >
            <Printer className="w-5 h-5" aria-hidden="true" />
            <span>Descargar / Imprimir PDF para el Profesor</span>
          </button>
        </div>
      </div>

      {/* OFFICIAL DIPLOMA / RESULTS HEADER (Prints cleanly in A4) */}
      <section
        className={`rounded-xl border-4 bg-slate-900 p-6 sm:p-8 print-card ${medalMeta.borderClass}`}
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Animated SVG Arcade Medal / Badge */}
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="shrink-0">
              <svg
                width="104"
                height="104"
                viewBox="0 0 104 104"
                role="img"
                aria-label={`Insignia ${medalMeta.title}`}
                className="drop-shadow-lg"
              >
                <defs>
                  <linearGradient id="medalGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={medalMeta.colorHex} />
                    <stop offset="100%" stopColor="#0F172A" stopOpacity="0.35" />
                  </linearGradient>
                </defs>
                {/* Ribbon */}
                <path d="M30 8 L46 42 L34 46 L20 14 Z" fill="#EF4444" />
                <path d="M74 8 L58 42 L70 46 L84 14 Z" fill="#3B82F6" />
                {/* Outer Ring */}
                <circle
                  cx="52"
                  cy="58"
                  r="38"
                  fill="#0F172A"
                  stroke={medalMeta.colorHex}
                  strokeWidth="5"
                />
                <circle
                  cx="52"
                  cy="58"
                  r="30"
                  fill="url(#medalGrad)"
                  stroke={medalMeta.colorHex}
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <text
                  x="52"
                  y="55"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="20"
                  fontWeight="800"
                  fontFamily="Outfit, sans-serif"
                >
                  {podiumRank}º
                </text>
                <text
                  x="52"
                  y="73"
                  textAnchor="middle"
                  fill={medalMeta.colorHex}
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {medalMeta.tier}
                </text>
              </svg>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300 print:text-amber-700">
                {isTop3
                  ? `Diploma Oficial Especial · Podio Top 3 (${medalMeta.tier})`
                  : `Informe Oficial de Resultados · Puesto ${podiumRank}º`}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white print:text-slate-950">
                {studentName}
              </h2>
              <p className="text-base font-bold text-sky-300 print:text-slate-800">
                Chapa desbloqueada: {medalMeta.title}
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-slate-300 print:text-slate-700 pt-1">
                <span>Fecha: {formattedDate}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Modalidad:{' '}
                  {durationMode === 'standard_20' ? 'Estándar 20 min' : 'Repaso 10 min'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-bold">
                  Modo de sesión:{' '}
                  {modeUsed === 'profesor' ? 'Modo Profesor' : 'Modo Alumno'}
                </span>
              </div>
            </div>
          </div>

          {/* Score & Verification Seal */}
          <div className="w-full md:w-auto rounded-xl bg-slate-950 print:bg-slate-100 border-2 border-slate-700 print:border-slate-400 p-4 text-center md:text-right space-y-1.5">
            <div className="text-xs text-slate-400 print:text-slate-600 uppercase font-semibold">
              Puntuación Total
            </div>
            <div className="font-display text-3xl font-extrabold text-amber-300 print:text-slate-950 tabular-nums">
              {totalScore} pts
            </div>
            <div className="pt-1 border-t border-slate-800 print:border-slate-300 flex items-center justify-center md:justify-end gap-1.5 text-xs font-mono text-emerald-300 print:text-emerald-800">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{verificationCode}</span>
            </div>
          </div>
        </div>
      </section>

      {/* PODIUM & FULL RANKING */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Visual Podium Top 3 */}
        <div className="lg:col-span-6 rounded-xl border-2 border-slate-700 bg-slate-900 p-5 space-y-4 print-card">
          <h3 className="font-display text-lg font-bold text-white print:text-slate-950 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <span>Podio Arcade (Top 3)</span>
          </h3>

          <div className="grid grid-cols-3 gap-3 items-end pt-4">
            {/* 2nd Place */}
            {topThree[1] && (
              <div className="rounded-xl border-2 border-slate-400 bg-slate-950 print:bg-slate-100 p-3 text-center space-y-1 min-h-[124px] flex flex-col justify-between">
                <div className="font-display text-xl font-extrabold text-slate-200 print:text-slate-800">
                  2º
                </div>
                <div className="text-xs font-bold text-white print:text-slate-900 truncate">
                  {topThree[1].name}
                </div>
                <div className="font-mono text-xs text-slate-300 print:text-slate-700 tabular-nums">
                  {topThree[1].score} pts
                </div>
              </div>
            )}

            {/* 1st Place */}
            {topThree[0] && (
              <div className="rounded-xl border-2 border-amber-400 bg-amber-950/30 print:bg-amber-50 p-3 text-center space-y-1 min-h-[154px] flex flex-col justify-between">
                <div className="font-display text-2xl font-extrabold text-amber-300 print:text-amber-700">
                  1º
                </div>
                <div className="text-sm font-extrabold text-white print:text-slate-950 truncate">
                  {topThree[0].name}
                </div>
                <div className="font-mono text-xs font-bold text-amber-200 print:text-amber-800 tabular-nums">
                  {topThree[0].score} pts
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {topThree[2] && (
              <div className="rounded-xl border-2 border-orange-400 bg-slate-950 print:bg-orange-50 p-3 text-center space-y-1 min-h-[108px] flex flex-col justify-between">
                <div className="font-display text-xl font-extrabold text-orange-300 print:text-orange-700">
                  3º
                </div>
                <div className="text-xs font-bold text-white print:text-slate-900 truncate">
                  {topThree[2].name}
                </div>
                <div className="font-mono text-xs text-orange-200 print:text-orange-800 tabular-nums">
                  {topThree[2].score} pts
                </div>
              </div>
            )}
          </div>

          {/* Complete Participant List */}
          <div className="pt-2 border-t border-slate-800 print:border-slate-300 space-y-1.5">
            {participants.map((p, idx) => (
              <div
                key={p.id}
                className={`flex items-center justify-between text-xs px-3 py-2 rounded-lg ${
                  p.isSelf
                    ? 'bg-sky-950/80 print:bg-sky-100 border border-sky-400 font-bold'
                    : 'bg-slate-950/60 print:bg-slate-50'
                }`}
              >
                <span className="text-slate-100 print:text-slate-900">
                  {idx + 1}º · {p.name} {p.isSelf ? '(Alumno evaluado)' : ''}
                </span>
                <span className="font-mono text-slate-200 print:text-slate-800 tabular-nums">
                  {p.score} pts · {p.timeLeft}s restantes
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* World Accuracy Breakdown */}
        <div className="lg:col-span-6 rounded-xl border-2 border-slate-700 bg-slate-900 p-5 space-y-4 print-card">
          <h3 className="font-display text-lg font-bold text-white print:text-slate-950 flex items-center gap-2">
            <Award className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <span>Desglose de Aciertos por Mundo (SERE UT3)</span>
          </h3>

          <div className="space-y-2.5">
            {([1, 2, 3, 4] as WorldId[]).map((wId) => {
              const st = worldStats[wId];
              const theme = WORLD_THEMES[wId];
              return (
                <div
                  key={wId}
                  className="rounded-lg border border-slate-700 print:border-slate-300 bg-slate-950/70 print:bg-slate-50 p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-bold text-white print:text-slate-950">
                      {theme.title}
                    </div>
                    <div className="text-xs text-slate-400 print:text-slate-600">
                      Insignia: {theme.badgeTitle}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                    <span className="text-emerald-300 print:text-emerald-700 font-bold">
                      {st.correct} aciertos
                    </span>
                    <span className="text-rose-300 print:text-rose-700">
                      {st.errors} fallos
                    </span>
                    <span className="text-amber-300 print:text-slate-900 font-bold">
                      {st.pointsEarned} pts
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TELEMETRY & 2.2x LAB ESTIMATION BLOCK */}
      <section className="rounded-xl border-2 border-sky-400/70 bg-slate-900 p-5 sm:p-6 space-y-5 print-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <h3 className="font-display text-lg sm:text-xl font-bold text-white print:text-slate-950">
              Telemetría de Tiempos y Estimación de Laboratorio
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-300 print:text-slate-700">
            Pausas &gt;3 min descontadas automáticamente:{' '}
            {formatDurationMmSs(telemetry.idleDeductedMs)}
          </span>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-lg bg-slate-950 print:bg-slate-50 border border-slate-700 print:border-slate-300 p-3">
            <div className="text-xs text-slate-400 print:text-slate-600">Hora de inicio</div>
            <div className="font-mono text-base font-bold text-white print:text-slate-950 tabular-nums mt-0.5">
              {formatClockTime(telemetry.sessionStartMs)}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 print:bg-slate-50 border border-slate-700 print:border-slate-300 p-3">
            <div className="text-xs text-slate-400 print:text-slate-600">Hora de fin</div>
            <div className="font-mono text-base font-bold text-white print:text-slate-950 tabular-nums mt-0.5">
              {formatClockTime(endMs)}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 print:bg-slate-50 border border-slate-700 print:border-slate-300 p-3">
            <div className="text-xs text-slate-400 print:text-slate-600">
              Duración activa neta
            </div>
            <div className="font-mono text-base font-bold text-sky-300 print:text-sky-800 tabular-nums mt-0.5">
              {formatDurationMmSs(netActiveMs)}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 print:bg-amber-50 border border-amber-400/60 print:border-amber-500 p-3">
            <div className="text-xs text-amber-200 print:text-amber-900 font-semibold">
              Equivalente Laboratorio VMs (2.2x)
            </div>
            <div className="font-mono text-base font-extrabold text-amber-300 print:text-amber-800 tabular-nums mt-0.5">
              {formatDurationMmSs(estimatedLabMs)}
            </div>
          </div>
        </div>

        {/* Phase Duration Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-700 print:border-slate-300 text-slate-300 print:text-slate-700">
                <th className="py-2 pr-4 font-semibold">Fase / Bloque DNS</th>
                <th className="py-2 px-4 font-semibold text-right">Tiempo invertido</th>
                <th className="py-2 pl-4 font-semibold text-right">Observación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 print:divide-slate-200">
              {phaseKeys.map((pk) => {
                const dur = telemetry.phaseDurationsMs[pk];
                const isSlowest = pk === slowestPhase && dur > 0;
                const worldIdx =
                  pk === 'world_1'
                    ? 1
                    : pk === 'world_2'
                    ? 2
                    : pk === 'world_3'
                    ? 3
                    : pk === 'world_4'
                    ? 4
                    : null;
                const hasMostErrors =
                  worldIdx !== null && mostErrorsWorld === worldIdx && maxErrors > 0;

                return (
                  <tr key={pk}>
                    <td className="py-2.5 pr-4 font-medium text-slate-100 print:text-slate-900">
                      {PHASE_LABELS[pk]}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-200 print:text-slate-900">
                      {formatDurationMmSs(dur)}
                    </td>
                    <td className="py-2.5 pl-4 text-right text-xs">
                      {hasMostErrors ? (
                        <span className="text-rose-300 print:text-rose-700 font-semibold">
                          Mayor número de fallos ({maxErrors})
                        </span>
                      ) : isSlowest ? (
                        <span className="text-amber-300 print:text-amber-800 font-semibold">
                          Bloque de mayor duración
                        </span>
                      ) : dur > 0 ? (
                        <span className="text-emerald-300 print:text-emerald-700">
                          Completado
                        </span>
                      ) : (
                        <span className="text-slate-500">Sin actividad</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Real Classroom Lab Justification */}
        <div className="rounded-lg bg-slate-950/85 print:bg-slate-100 border border-slate-700 print:border-slate-300 p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-200 print:text-slate-800 leading-relaxed">
          <Monitor className="w-5 h-5 text-sky-400 print:text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <strong className="text-white print:text-slate-950">
              Justificación de estimación en aula real (Windows Server + Windows 11 en máquinas virtuales · Factor 2.2x):
            </strong>{' '}
            El tiempo equivalente estimado en laboratorio real (
            <span className="font-mono font-bold">
              {formatDurationMmSs(estimatedLabMs)}
            </span>
            ) contempla el arranque de las máquinas virtuales, la instalación del rol DNS
            en <em>Server Manager</em>, la apertura y configuración en consolas{' '}
            <code className="font-mono">dnsmgmt.msc</code> e{' '}
            <code className="font-mono">inetmgr.exe</code>, y las pruebas reales de
            resolución y caché en <code className="font-mono">cmd.exe</code>.
          </div>
        </div>

        <div className="hidden print:flex items-center justify-between pt-4 border-t border-slate-300 text-xs text-slate-600">
          <span>DNS ARCADE: Misión Pixel &amp; Glitch · 2º SMR SERE UT3</span>
          <span className="font-mono flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Código de verificación: {verificationCode}
          </span>
        </div>
      </section>
    </main>
  );
};
