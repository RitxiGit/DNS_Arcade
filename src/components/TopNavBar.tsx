import React from 'react';
import {
  Volume2,
  VolumeX,
  GraduationCap,
  ShieldCheck,
  Heart,
  Flame,
  Clock,
  ChevronDown,
  ChevronUp,
  Home,
  BookOpen,
} from 'lucide-react';
import { AppView, UserMode, WorldId } from '../types/game';
import { WORLD_THEMES } from '../data/campaignData';
import { formatDurationMmSs } from '../utils/telemetry';

interface TopNavBarProps {
  currentView: AppView;
  currentWorld: WorldId;
  userMode: UserMode;
  teacherPanelOpen: boolean;
  onToggleTeacherPanel: () => void;
  onRequestProfessorMode: () => void;
  onSwitchToStudentMode: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  score: number;
  streak: number;
  lives: number;
  elapsedMs: number;
  campaignSecondsLeft: number;
  onGoLobby: () => void;
  onGoBriefing: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  currentView,
  currentWorld,
  userMode,
  teacherPanelOpen,
  onToggleTeacherPanel,
  onRequestProfessorMode,
  onSwitchToStudentMode,
  isMuted,
  onToggleMute,
  score,
  streak,
  lives,
  elapsedMs,
  campaignSecondsLeft,
  onGoLobby,
  onGoBriefing,
}) => {
  const worldTheme = WORLD_THEMES[currentWorld];
  const streakMultiplier = streak >= 4 ? 3 : streak >= 2 ? 2 : 1;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-slate-700/80 bg-slate-950/95 backdrop-blur-md no-print">
      <div className="max-w-[1360px] mx-auto px-3 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
        {/* Brand & Back to Lobby / Briefing */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onGoLobby}
            className="min-h-[40px] px-2.5 sm:px-3 py-1 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-left flex items-center gap-2 transition-colors"
            title="Ir al Lobby principal"
          >
            <Home className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
            <span className="font-display font-extrabold text-sm sm:text-base tracking-tight text-white whitespace-nowrap">
              DNS ARCADE
            </span>
          </button>

          <button
            type="button"
            onClick={onGoBriefing}
            className={`min-h-[40px] px-2.5 sm:px-3 py-1 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              currentView === 'briefing'
                ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                : 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200'
            }`}
            title="Ver Briefing: Cómo jugar y puntuación"
          >
            <BookOpen className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Cómo Jugar</span>
          </button>

          {currentView === 'campaign' && (
            <div className="hidden xl:flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <span
                className="px-2 py-1 rounded-md border font-mono whitespace-nowrap"
                style={{
                  borderColor: worldTheme.borderHex,
                  color: worldTheme.primaryAccent,
                  backgroundColor: worldTheme.bgHex,
                }}
              >
                Mundo {currentWorld}/4 · {worldTheme.arcadeStyle}
              </span>
            </div>
          )}
        </div>

        {/* Center Live HUD (Active during Campaign or Arena) */}
        {(currentView === 'campaign' || currentView === 'arena') && (
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 text-sm">
            {/* Score & Streak */}
            <div className="flex items-center gap-1.5 font-mono tabular-nums">
              <span className="text-slate-400 text-[11px]">PUNTOS</span>
              <span className="text-amber-300 font-bold text-sm sm:text-base">{score}</span>
              {streakMultiplier > 1 && (
                <span className="flex items-center gap-0.5 text-xs font-bold text-orange-300">
                  <Flame className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                  x{streakMultiplier}
                </span>
              )}
            </div>

            {/* 3 Lives (Campaign only) */}
            {currentView === 'campaign' && (
              <div
                className="flex items-center gap-1"
                aria-label={`Integridad de red: ${lives} de 3 vidas`}
              >
                {[1, 2, 3].map((idx) => (
                  <Heart
                    key={idx}
                    className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform ${
                      idx <= lives
                        ? 'text-red-500 fill-red-500 scale-100'
                        : 'text-slate-700 scale-90'
                    }`}
                    aria-hidden="true"
                  />
                ))}
                <span className="text-xs font-mono text-slate-300 ml-0.5 tabular-nums">
                  {lives}/3
                </span>
              </div>
            )}

            {/* Campaign 20:00 Countdown OR Arena Elapsed Timer */}
            {currentView === 'campaign' ? (
              <div
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border font-mono text-xs sm:text-sm font-bold tabular-nums ${
                  campaignSecondsLeft <= 120
                    ? 'bg-red-950/90 border-red-400 text-red-200'
                    : 'bg-slate-900 border-sky-400/60 text-sky-300'
                }`}
                title="Cronómetro regresivo de Campaña (20:00)"
              >
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{formatDurationMmSs(campaignSecondsLeft * 1000)}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 font-mono text-xs text-slate-300 tabular-nums">
                <Clock className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span>{formatDurationMmSs(elapsedMs)}</span>
              </div>
            )}
          </div>
        )}

        {/* Right Controls: Sound Toggle + Mandatory Universal Mode Selector */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Activar Sonido' : 'Silenciar Sonido'}
            className="arcade-btn min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-lg border-2 border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
                <span className="hidden lg:inline">Activar Sonido</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span className="hidden lg:inline">Silenciar</span>
              </>
            )}
          </button>

          {/* Dual Universal Mode Selector */}
          <div
            className="flex items-center p-0.5 rounded-lg bg-slate-900 border-2 border-slate-700"
            role="group"
            aria-label="Selector universal de modo"
          >
            <button
              type="button"
              onClick={onSwitchToStudentMode}
              className={`min-h-[38px] px-2.5 sm:px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                userMode === 'alumno'
                  ? 'bg-sky-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Modo Alumno</span>
              <span className="sm:hidden">Alumno</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (userMode === 'profesor') {
                  onToggleTeacherPanel();
                } else {
                  onRequestProfessorMode();
                }
              }}
              className={`min-h-[38px] px-2.5 sm:px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                userMode === 'profesor'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Modo Profesor</span>
              <span className="sm:hidden">Profesor</span>
            </button>
          </div>

          {userMode === 'profesor' && (
            <button
              type="button"
              onClick={onToggleTeacherPanel}
              aria-expanded={teacherPanelOpen}
              className="min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-amber-500/20 border-2 border-amber-400 text-amber-300 text-[11px] sm:text-xs font-extrabold tracking-wide flex items-center gap-1.5 whitespace-nowrap shrink-0"
              title={teacherPanelOpen ? 'Ocultar barra docente' : 'Mostrar URL, Sala y QR'}
            >
              <span>MODO PROFESOR ACTIVO</span>
              {teacherPanelOpen ? (
                <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
