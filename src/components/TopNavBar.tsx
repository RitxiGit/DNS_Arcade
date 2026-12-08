import React, { useState } from 'react';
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
  Eye,
  Trophy,
  Swords,
  Home,
} from 'lucide-react';
import { AppView, UserMode, WorldId } from '../types/game';
import { WORLD_THEMES } from '../data/campaignData';
import { formatDurationMmSs } from '../utils/telemetry';

interface TopNavBarProps {
  currentView: AppView;
  currentWorld: WorldId;
  userMode: UserMode;
  onRequestProfessorMode: () => void;
  onSwitchToStudentMode: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  score: number;
  streak: number;
  lives: number;
  elapsedMs: number;
  showAnswersInTeacherMode: boolean;
  onToggleShowAnswers: () => void;
  onJumpToWorld: (worldId: WorldId) => void;
  onJumpToArena: () => void;
  onSimulatePodiumPdf: () => void;
  onGoLobby: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  currentView,
  currentWorld,
  userMode,
  onRequestProfessorMode,
  onSwitchToStudentMode,
  isMuted,
  onToggleMute,
  score,
  streak,
  lives,
  elapsedMs,
  showAnswersInTeacherMode,
  onToggleShowAnswers,
  onJumpToWorld,
  onJumpToArena,
  onSimulatePodiumPdf,
  onGoLobby,
}) => {
  const [teacherPanelOpen, setTeacherPanelOpen] = useState(false);
  const worldTheme = WORLD_THEMES[currentWorld];
  const streakMultiplier = streak >= 4 ? 3 : streak >= 2 ? 2 : 1;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-slate-700/80 bg-slate-950/95 backdrop-blur-md no-print">
      <div className="max-w-[1360px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Back to Lobby */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onGoLobby}
            className="min-h-[48px] px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-left flex items-center gap-2.5 transition-colors"
            title="Volver al Lobby principal"
          >
            <Home className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
            <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-white whitespace-nowrap">
              DNS ARCADE
            </span>
          </button>

          {currentView === 'campaign' && (
            <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-slate-200">
              <span
                className="px-2.5 py-1 rounded-md border font-mono"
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
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-sm">
            {/* Score & Streak */}
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <span className="text-slate-400 text-xs">PUNTOS</span>
              <span className="text-amber-300 font-bold text-base">{score}</span>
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
                className="flex items-center gap-1.5"
                aria-label={`Integridad de red: ${lives} de 3 vidas`}
              >
                {[1, 2, 3].map((idx) => (
                  <Heart
                    key={idx}
                    className={`w-5 h-5 transition-transform ${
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

            {/* Active Session Timer */}
            <div className="flex items-center gap-1.5 font-mono text-xs text-slate-300 tabular-nums">
              <Clock className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>{formatDurationMmSs(elapsedMs)}</span>
            </div>
          </div>
        )}

        {/* Right Controls: Sound Toggle + Mandatory Universal Mode Selector */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Activar Sonido' : 'Silenciar Sonido'}
            className="arcade-btn min-h-[48px] px-3 py-2 rounded-lg border-2 border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
                <span className="hidden sm:inline">Activar Sonido</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span className="hidden sm:inline">Silenciar</span>
              </>
            )}
          </button>

          {/* Dual Universal Mode Selector */}
          <div
            className="flex items-center p-1 rounded-lg bg-slate-900 border-2 border-slate-700"
            role="group"
            aria-label="Selector universal de modo"
          >
            <button
              type="button"
              onClick={onSwitchToStudentMode}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                userMode === 'alumno'
                  ? 'bg-sky-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>Modo Alumno</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (userMode === 'profesor') {
                  setTeacherPanelOpen((prev) => !prev);
                } else {
                  onRequestProfessorMode();
                }
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                userMode === 'profesor'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Modo Profesor</span>
            </button>
          </div>

          {userMode === 'profesor' && (
            <button
              type="button"
              onClick={() => setTeacherPanelOpen((prev) => !prev)}
              className="min-h-[48px] px-3 py-2 rounded-lg bg-amber-500/20 border-2 border-amber-400 text-amber-300 text-xs font-extrabold tracking-wide flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>MODO PROFESOR ACTIVO</span>
              {teacherPanelOpen ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Teacher Control Drawer */}
      {userMode === 'profesor' && teacherPanelOpen && (
        <div className="border-t border-amber-400/40 bg-amber-950/35 px-4 py-3">
          <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-amber-200 mr-1">
                Navegación libre docente:
              </span>
              {([1, 2, 3, 4] as WorldId[]).map((wId) => (
                <button
                  key={wId}
                  type="button"
                  onClick={() => {
                    onJumpToWorld(wId);
                    setTeacherPanelOpen(false);
                  }}
                  className="min-h-[48px] px-3 py-1.5 rounded-lg border-2 border-amber-400/50 bg-slate-900 hover:bg-amber-400 hover:text-slate-950 text-amber-100 text-xs font-bold whitespace-nowrap"
                >
                  Mundo {wId}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  onJumpToArena();
                  setTeacherPanelOpen(false);
                }}
                className="min-h-[48px] px-3 py-1.5 rounded-lg border-2 border-fuchsia-400/70 bg-slate-900 hover:bg-fuchsia-400 hover:text-slate-950 text-fuchsia-200 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Swords className="w-4 h-4" aria-hidden="true" />
                <span>Entrar Arena Final</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleShowAnswers}
                className={`min-h-[48px] px-3 py-1.5 rounded-lg border-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
                  showAnswersInTeacherMode
                    ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                    : 'bg-slate-900 text-emerald-200 border-emerald-500/60 hover:bg-emerald-950'
                }`}
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span>
                  {showAnswersInTeacherMode
                    ? 'Ocultar Soluciones'
                    : 'Mostrar Respuestas Correctas'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSimulatePodiumPdf();
                  setTeacherPanelOpen(false);
                }}
                className="min-h-[48px] px-3 py-1.5 rounded-lg border-2 border-amber-300 bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trophy className="w-4 h-4" aria-hidden="true" />
                <span>Simular Podio Top 3 (Probar PDF)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSwitchToStudentMode();
                  setTeacherPanelOpen(false);
                }}
                className="min-h-[48px] px-3 py-1.5 rounded-lg border-2 border-slate-500 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-bold whitespace-nowrap"
              >
                Volver a Modo Alumno
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
