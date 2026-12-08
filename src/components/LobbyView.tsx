import React, { useState, useRef } from 'react';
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
  RotateCcw,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import {
  UserMode,
  WorldId,
  WorldStats,
} from '../types/game';
import { WORLD_THEMES } from '../data/campaignData';
import { retroAudio } from '../utils/audio';
import { ArcadeArtwork } from './ArcadeArtwork';

interface LobbyViewProps {
  studentName: string;
  onChangeStudentName: (name: string) => void;
  userMode: UserMode;
  isTeacherPanelOpen?: boolean;
  activeRoomCode: string;
  isRoomFromUrl: boolean;
  isAutoConnected: boolean;
  unlockedWorlds: Record<WorldId, boolean>;
  worldStats: Record<WorldId, WorldStats>;
  onStartCampaignWorld: (worldId: WorldId) => void;
  onStartArena: () => void;
  onOpenBriefing: () => void;
  onResetProgress: () => void;
  hasAnyProgress: boolean;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  studentName,
  onChangeStudentName,
  userMode,
  isTeacherPanelOpen = false,
  activeRoomCode,
  isRoomFromUrl,
  isAutoConnected,
  unlockedWorlds,
  worldStats,
  onStartCampaignWorld,
  onStartArena,
  onOpenBriefing,
  onResetProgress,
  hasAnyProgress,
}) => {
  const [nameError, setNameError] = useState('');
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [lockedWorldNotice, setLockedWorldNotice] = useState<string>('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  const validateAndRun = (action: () => void) => {
    setLockedWorldNotice('');
    if (!studentName.trim() && userMode !== 'profesor') {
      retroAudio.playError();
      setNameError('Introduce tu nombre y apellidos antes de comenzar la misión.');
      setPendingAction(() => action);
      nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => nameInputRef.current?.focus(), 200);
      return;
    }
    setNameError('');
    setPendingAction(null);
    action();
  };

  const handleQuickGuestStart = () => {
    const fallbackName = 'Alumno SMR';
    onChangeStudentName(fallbackName);
    setNameError('');
    const actionToRun = pendingAction;
    setPendingAction(null);
    if (actionToRun) {
      actionToRun();
    } else {
      retroAudio.playLevelStart();
      onStartCampaignWorld(nextCampaignWorld);
    }
  };

  const completedCount = ([1, 2, 3, 4] as WorldId[]).filter(
    (id) => worldStats[id].completed
  ).length;

  // Smart resume: pick first unlocked & uncompleted world, or World 1
  const nextCampaignWorld: WorldId =
    ([1, 2, 3, 4] as WorldId[]).find(
      (id) => unlockedWorlds[id] && !worldStats[id].completed
    ) ?? 1;

  return (
    <main
      className={`flex-1 flex flex-col justify-between w-full max-w-[1360px] mx-auto px-3 sm:px-4 ${
        isTeacherPanelOpen ? 'pt-2 pb-4 gap-2.5' : 'pt-2.5 pb-5 gap-3'
      } lg:max-h-[820px]`}
    >
      {/* Hero + Configuration Bento Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left Hero Identity Card */}
        <div
          className={`lg:col-span-7 rounded-xl border-2 border-sky-400/70 bg-slate-900 flex flex-col justify-between shadow-lg ${
            isTeacherPanelOpen ? 'p-3 sm:p-3.5' : 'p-4 sm:p-5'
          }`}
        >
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-300">
              <span>2º SMR</span>
              <span aria-hidden="true">·</span>
              <span>Servicios en Red (UT3: DNS)</span>
              <span aria-hidden="true">·</span>
              <span>Accesibilidad DUA</span>
            </div>

            <h1 className="font-display text-xl sm:text-2xl xl:text-[26px] font-extrabold text-white tracking-tight text-balance leading-tight">
              DNS ARCADE: Misión Pixel &amp; Glitch
            </h1>

            <p className="text-xs sm:text-sm text-slate-200 leading-snug max-w-2xl">
              Rescata la red de las empresas <strong>Glitch</strong> y{' '}
              <strong>Pixel</strong> superando 4 mundos arcade de configuración real en
              Windows Server y Windows 11, y compite después en el Duelo Final de
              supervivencia.
            </p>
          </div>

          {/* 3-Item Quick Guide */}
          <div className="mt-2 pt-2 border-t border-slate-700/80 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
            <div>
              <p className="font-bold text-sky-300">Acto 1 · 4 Mundos (20:00)</p>
              <p className="text-slate-300 mt-0.5 leading-snug">
                16 retos con reloj de 20 min: Test táctico, Constructor DUA y cmd.exe.
              </p>
            </div>
            <div>
              <p className="font-bold text-amber-300">3 Vidas de Red</p>
              <p className="text-slate-300 mt-0.5 leading-snug">
                Cada fallo muestra una pista enfocada en errores reales de taller.
              </p>
            </div>
            <div>
              <p className="font-bold text-emerald-300">Acto 2 · Arena (10:00)</p>
              <p className="text-slate-300 mt-0.5 leading-snug">
                Reloj Maestro 10 min + reloj de 60s (+6s acierto, 5s bloqueo al fallar).
              </p>
            </div>
          </div>
        </div>

        {/* Right Student Setup & Entry Card */}
        <div
          className={`lg:col-span-5 rounded-xl border-2 border-slate-600 bg-slate-900 flex flex-col justify-between gap-2 shadow-lg ${
            isTeacherPanelOpen ? 'p-3 sm:p-3.5' : 'p-4 sm:p-5'
          }`}
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <h2 className="font-display text-base font-bold text-white">
                Identificación y Configuración
              </h2>
              <div className="flex items-center gap-1.5">
                {hasAnyProgress && (
                  <button
                    type="button"
                    onClick={onResetProgress}
                    title="Reiniciar progreso de la sesión"
                    className="min-h-[34px] px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-600 flex items-center gap-1 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>Reiniciar</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenBriefing}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-600 bg-slate-950 hover:border-sky-400 text-sky-300 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Ver Briefing</span>
                </button>
              </div>
            </div>

            {/* Mandatory Student Name */}
            <div>
              <label
                htmlFor="student-name-input"
                className="block text-xs font-semibold text-slate-200 mb-1"
              >
                Nombre y Apellidos del Alumno <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  ref={nameInputRef}
                  id="student-name-input"
                  type="text"
                  value={studentName}
                  onChange={(e) => {
                    onChangeStudentName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  placeholder="Ej.: Lucía García Navarro"
                  className={`w-full min-h-[42px] pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border-2 focus:outline-none text-sm text-white placeholder:text-slate-500 ${
                    nameError
                      ? 'border-red-400 ring-2 ring-red-400/40'
                      : 'border-slate-600 focus:border-sky-400'
                  }`}
                />
              </div>
              {isRoomFromUrl && (
                <div
                  role="status"
                  className={`mt-2 rounded-lg border-2 p-2.5 text-xs space-y-0.5 ${
                    isAutoConnected
                      ? 'bg-emerald-950/75 border-emerald-400 text-emerald-100'
                      : 'bg-sky-950/75 border-sky-400 text-sky-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-bold">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          isAutoConnected ? 'text-emerald-400' : 'text-sky-300'
                        }`}
                        aria-hidden="true"
                      />
                      {isAutoConnected
                        ? `Conectado automáticamente a la Sala ${activeRoomCode}`
                        : `Sala de aula pre-cargada: ${activeRoomCode}`}
                    </span>
                    <span className="font-mono text-sm tracking-widest font-extrabold">
                      {activeRoomCode}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-90">
                    {isAutoConnected
                      ? `Identificado como ${studentName.trim()}. Ya puedes iniciar la Campaña o entrar directo a la Arena Final.`
                      : 'Escribe tu nombre y apellidos arriba para quedar conectado al instante.'}
                  </p>
                </div>
              )}

              {nameError && (
                <div
                  role="alert"
                  className="mt-2 rounded-lg bg-red-950/80 border border-red-400 p-2.5 space-y-1.5 text-xs text-red-100"
                >
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
                    <span>{nameError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickGuestStart}
                    className="min-h-[36px] px-3 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-1.5"
                  >
                    <span>Usar nombre rápido («Alumno SMR») y entrar</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {/* Fixed Closed Timing Structure */}
            <div className="rounded-lg border border-sky-400/60 bg-sky-400/10 px-2.5 py-1.5 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
              <p className="text-[11px] text-slate-200 leading-tight">
                <strong className="text-white">20 min Campaña + 10 min Gran Final</strong>
                <span className="text-slate-300"> · Cierre automático a 00:00 conservando puntos.</span>
              </p>
            </div>
          </div>

          {/* Direct Action Selectors: Acto 1 & Acto 2 side-by-side on desktop/tablet */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                validateAndRun(() => {
                  retroAudio.playLevelStart();
                  onStartCampaignWorld(nextCampaignWorld);
                })
              }
              className="arcade-btn w-full min-h-[44px] px-3 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold text-xs sm:text-sm border-2 border-sky-200 shadow-[0_3px_0_0_#0284c7] flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-slate-950 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {nextCampaignWorld > 1
                  ? `Acto 1: Mundo ${nextCampaignWorld}`
                  : 'Acto 1: Campaña'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                validateAndRun(() => {
                  retroAudio.playLevelStart();
                  onStartArena();
                })
              }
              className="arcade-btn w-full min-h-[44px] px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs sm:text-sm border-2 border-purple-300 shadow-[0_3px_0_0_#581c87] flex items-center justify-center gap-2"
            >
              <Swords className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Acto 2: Arena Final</span>
            </button>
          </div>
        </div>
      </section>

      {/* Visual Map of the 4 Arcade Worlds */}
      <section
        aria-labelledby="world-map-heading"
        className="flex-1 flex flex-col gap-2 min-h-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2
              id="world-map-heading"
              className="font-display text-base sm:text-lg font-bold text-white"
            >
              Mapa de los 4 Mundos Arcade
            </h2>
            <span className="text-xs text-slate-300 hidden sm:inline">
              · Supera cada mundo para desbloquear el siguiente y obtener el PDF al final.
            </span>
          </div>
          <div className="text-xs sm:text-sm font-mono text-slate-300 tabular-nums">
            Insignias: {completedCount} / 4
          </div>
        </div>

        {lockedWorldNotice && (
          <div
            role="status"
            className="rounded-xl bg-amber-950/80 border-2 border-amber-400 px-3 py-1.5 text-xs font-semibold text-amber-100 flex items-center gap-2"
          >
            <Lock className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span>{lockedWorldNotice}</span>
          </div>
        )}

        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {([1, 2, 3, 4] as WorldId[]).map((wId) => {
            const theme = WORLD_THEMES[wId];
            const stats = worldStats[wId];
            const isUnlocked = unlockedWorlds[wId];

            return (
              <div
                key={wId}
                className={`rounded-xl border-2 flex flex-col justify-between transition-transform h-full ${
                  isTeacherPanelOpen ? 'p-2.5 sm:p-3 gap-1.5' : 'p-3 sm:p-3.5 gap-2.5'
                }`}
                style={{
                  backgroundColor: theme.bgHex,
                  borderColor: isUnlocked ? theme.borderHex : '#334155',
                  opacity: isUnlocked ? 1 : 0.85,
                }}
              >
                <div className="flex-1 flex flex-col space-y-1.5 min-h-0">
                  <ArcadeArtwork
                    theme={theme}
                    compact
                    heightClass={
                      isTeacherPanelOpen
                        ? 'h-20 xl:flex-1 xl:min-h-[72px] xl:max-h-[120px]'
                        : 'h-24 xl:flex-1 xl:min-h-[84px] xl:max-h-[172px]'
                    }
                  />

                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span style={{ color: theme.primaryAccent }} className="font-bold truncate">
                      {theme.arcadeStyle}
                    </span>
                    {stats.completed ? (
                      <span className="flex items-center gap-1 text-emerald-300 font-bold shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Completado
                      </span>
                    ) : isUnlocked ? (
                      <span className="flex items-center gap-1 text-amber-300 font-bold shrink-0">
                        <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                        Disponible
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-slate-400 shrink-0">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        Bloqueado
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-sm sm:text-[15px] font-bold text-white leading-tight">
                    {theme.title}
                  </h3>
                  <p className="text-[11px] text-slate-300 leading-tight line-clamp-2">
                    {theme.subtitle}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-700/70">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1 text-slate-200 font-medium truncate">
                      <Award
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: theme.highlightAccent }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{theme.badgeTitle}</span>
                    </span>
                    <span className="font-mono text-slate-300 tabular-nums shrink-0">
                      {stats.pointsEarned} pts
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isUnlocked) {
                        retroAudio.playError();
                        setLockedWorldNotice(
                          `El Mundo ${wId} está bloqueado: supera primero el Mundo ${wId - 1}.`
                        );
                        return;
                      }
                      validateAndRun(() => {
                        retroAudio.playLevelStart();
                        onStartCampaignWorld(wId);
                      });
                    }}
                    className={`arcade-btn w-full min-h-[42px] px-3 py-1.5 rounded-lg font-bold text-xs sm:text-sm border-2 flex items-center justify-center gap-2 ${
                      !isUnlocked ? 'opacity-65 hover:opacity-90' : ''
                    }`}
                    style={{
                      backgroundColor: isUnlocked ? theme.primaryAccent : '#1E293B',
                      color: isUnlocked ? '#090D16' : '#CBD5E1',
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
