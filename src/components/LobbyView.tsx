import React, { useState } from 'react';
import {
  Play,
  Swords,
  Lock,
  Unlock,
  CheckCircle2,
  User,
  Clock,
  Award,
  AlertCircle,
  FileText,
} from 'lucide-react';
import {
  SessionDuration,
  UserMode,
  WorldId,
  WorldStats,
} from '../types/game';
import { WORLD_THEMES } from '../data/campaignData';
import { retroAudio } from '../utils/audio';

interface LobbyViewProps {
  studentName: string;
  onChangeStudentName: (name: string) => void;
  durationMode: SessionDuration;
  onChangeDurationMode: (d: SessionDuration) => void;
  userMode: UserMode;
  unlockedWorlds: Record<WorldId, boolean>;
  worldStats: Record<WorldId, WorldStats>;
  onStartCampaignWorld: (worldId: WorldId) => void;
  onStartArena: () => void;
  onOpenReport: () => void;
  hasAnyProgress: boolean;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  studentName,
  onChangeStudentName,
  durationMode,
  onChangeDurationMode,
  userMode,
  unlockedWorlds,
  worldStats,
  onStartCampaignWorld,
  onStartArena,
  onOpenReport,
  hasAnyProgress,
}) => {
  const [nameError, setNameError] = useState('');

  const validateAndRun = (action: () => void) => {
    if (!studentName.trim()) {
      retroAudio.playError();
      setNameError('Introduce tu nombre y apellidos antes de comenzar la misión.');
      return;
    }
    setNameError('');
    action();
  };

  const completedCount = ([1, 2, 3, 4] as WorldId[]).filter(
    (id) => worldStats[id].completed
  ).length;

  return (
    <main className="max-w-[1360px] mx-auto px-4 py-6 sm:py-8 space-y-8">
      {/* Hero + Configuration Bento Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Hero Identity Card */}
        <div className="lg:col-span-7 rounded-xl border-2 border-sky-400/70 bg-slate-900 p-6 sm:p-8 flex flex-col justify-between shadow-lg">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-300">
              <span>2º SMR</span>
              <span aria-hidden="true">·</span>
              <span>Servicios en Red (UT3: DNS)</span>
              <span aria-hidden="true">·</span>
              <span>Accesibilidad DUA</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight text-balance leading-tight">
              DNS ARCADE: Misión Pixel &amp; Glitch
            </h1>

            <p className="text-base text-slate-200 leading-relaxed max-w-2xl">
              Rescata la red de las empresas <strong>Glitch</strong> y{' '}
              <strong>Pixel</strong> superando 4 mundos arcade de configuración real en
              Windows Server y Windows 11, y compite después en el Duelo Final de
              supervivencia.
            </p>
          </div>

          {/* 3-Item Quick Guide */}
          <div className="mt-6 pt-5 border-t border-slate-700/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="font-bold text-sky-300">Acto 1 · 4 Mundos</p>
              <p className="text-slate-300 text-xs mt-1">
                Test táctico, Constructor DUA con banco de conceptos y consola cmd.exe.
              </p>
            </div>
            <div>
              <p className="font-bold text-amber-300">3 Vidas de Red</p>
              <p className="text-slate-300 text-xs mt-1">
                Cada fallo muestra una pista inteligente enfocada en errores reales de taller.
              </p>
            </div>
            <div>
              <p className="font-bold text-emerald-300">Acto 2 · Arena Final</p>
              <p className="text-slate-300 text-xs mt-1">
                Reloj de 60s, +6s por acierto, bloqueo de 5s con repetición al fallar y PDF final.
              </p>
            </div>
          </div>
        </div>

        {/* Right Student Setup & Entry Card */}
        <div className="lg:col-span-5 rounded-xl border-2 border-slate-600 bg-slate-900 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-lg">
          <div className="space-y-5">
            <h2 className="font-display text-xl font-bold text-white">
              Identificación y Configuración
            </h2>

            {/* Mandatory Student Name */}
            <div>
              <label
                htmlFor="student-name-input"
                className="block text-sm font-semibold text-slate-200 mb-1.5"
              >
                Nombre y Apellidos del Alumno <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <User
                  className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="student-name-input"
                  type="text"
                  value={studentName}
                  onChange={(e) => {
                    onChangeStudentName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  placeholder="Ej.: Lucía García Navarro"
                  className="w-full min-h-[48px] pl-11 pr-4 py-2 rounded-lg bg-slate-950 border-2 border-slate-600 focus:border-sky-400 focus:outline-none text-white placeholder:text-slate-500"
                />
              </div>
              {nameError && (
                <div
                  role="alert"
                  className="mt-2 flex items-center gap-2 text-xs font-semibold text-red-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{nameError}</span>
                </div>
              )}
            </div>

            {/* Duration Campaign Selector */}
            <div>
              <span className="block text-sm font-semibold text-slate-200 mb-2">
                Duración de la Campaña
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playChipClick();
                    onChangeDurationMode('standard_20');
                  }}
                  className={`arcade-btn min-h-[48px] px-3 py-2 rounded-lg border-2 text-left flex items-center gap-2.5 ${
                    durationMode === 'standard_20'
                      ? 'bg-sky-400/20 border-sky-400 text-white'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <Clock className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-bold">Sesión Estándar: 20 min</div>
                    <div className="text-[11px] text-slate-300">16 retos (4 por mundo)</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playChipClick();
                    onChangeDurationMode('quick_10');
                  }}
                  className={`arcade-btn min-h-[48px] px-3 py-2 rounded-lg border-2 text-left flex items-center gap-2.5 ${
                    durationMode === 'quick_10'
                      ? 'bg-amber-400/20 border-amber-400 text-white'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <Clock className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-bold">Repaso Rápido: 10 min</div>
                    <div className="text-[11px] text-slate-300">8 retos esenciales</div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Direct Action Selectors: Acto 1 vs Acto 2 */}
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() =>
                validateAndRun(() => {
                  retroAudio.playLevelStart();
                  onStartCampaignWorld(1);
                })
              }
              className="arcade-btn w-full min-h-[52px] px-5 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold text-base border-2 border-sky-200 shadow-[0_4px_0_0_#0284c7] flex items-center justify-center gap-2.5"
            >
              <Play className="w-5 h-5 fill-slate-950" aria-hidden="true" />
              <span>Acto 1: Iniciar Campaña Arcade</span>
            </button>

            <button
              type="button"
              onClick={() =>
                validateAndRun(() => {
                  retroAudio.playLevelStart();
                  onStartArena();
                })
              }
              className="arcade-btn w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm border-2 border-purple-300 shadow-[0_4px_0_0_#581c87] flex items-center justify-center gap-2"
            >
              <Swords className="w-4 h-4" aria-hidden="true" />
              <span>Acto 2: Arena Final — Duelo a Muerte en Sala Común</span>
            </button>

            {hasAnyProgress && (
              <button
                type="button"
                onClick={() => validateAndRun(onOpenReport)}
                className="arcade-btn w-full min-h-[48px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm border-2 border-slate-500 flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>Ver Podio e Informe PDF ({completedCount}/4 mundos)</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Visual Map of the 4 Arcade Worlds */}
      <section aria-labelledby="world-map-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="world-map-heading"
              className="font-display text-2xl font-bold text-white"
            >
              Mapa de los 4 Mundos Arcade
            </h2>
            <p className="text-sm text-slate-300">
              {userMode === 'profesor'
                ? 'Modo Profesor activo: todos los mundos están desbloqueados para acceso directo.'
                : 'Supera cada mundo para desbloquear el siguiente y ganar su insignia técnica.'}
            </p>
          </div>
          <div className="text-sm font-mono text-slate-300 tabular-nums">
            Insignias desbloqueadas: {completedCount} / 4
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {([1, 2, 3, 4] as WorldId[]).map((wId) => {
            const theme = WORLD_THEMES[wId];
            const stats = worldStats[wId];
            const isUnlocked = userMode === 'profesor' || unlockedWorlds[wId];

            return (
              <div
                key={wId}
                className="rounded-xl p-5 border-2 flex flex-col justify-between gap-4 transition-transform"
                style={{
                  backgroundColor: theme.bgHex,
                  borderColor: isUnlocked ? theme.borderHex : '#334155',
                  opacity: isUnlocked ? 1 : 0.72,
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span style={{ color: theme.primaryAccent }} className="font-bold">
                      {theme.arcadeStyle}
                    </span>
                    {stats.completed ? (
                      <span className="flex items-center gap-1 text-emerald-300 font-bold">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Completado
                      </span>
                    ) : isUnlocked ? (
                      <span className="flex items-center gap-1 text-amber-300 font-bold">
                        <Unlock className="w-4 h-4" aria-hidden="true" />
                        Disponible
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-slate-400">
                        <Lock className="w-4 h-4" aria-hidden="true" />
                        Bloqueado
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-bold text-white leading-snug">
                    {theme.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {theme.subtitle}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-700/70">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-slate-200 font-medium">
                      <Award
                        className="w-4 h-4"
                        style={{ color: theme.highlightAccent }}
                        aria-hidden="true"
                      />
                      {theme.badgeTitle}
                    </span>
                    <span className="font-mono text-slate-300 tabular-nums">
                      {stats.pointsEarned} pts
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() =>
                      validateAndRun(() => {
                        retroAudio.playLevelStart();
                        onStartCampaignWorld(wId);
                      })
                    }
                    className="arcade-btn w-full min-h-[48px] px-4 py-2 rounded-lg font-bold text-sm border-2 flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: isUnlocked ? theme.primaryAccent : '#1E293B',
                      color: isUnlocked ? '#090D16' : '#94A3B8',
                      borderColor: isUnlocked ? theme.borderHex : '#475569',
                    }}
                  >
                    {isUnlocked ? (
                      <>
                        <Play className="w-4 h-4" aria-hidden="true" />
                        <span>{stats.completed ? 'Rejugar Mundo' : `Entrar al Mundo ${wId}`}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" aria-hidden="true" />
                        <span>Supera el Mundo {wId - 1}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
