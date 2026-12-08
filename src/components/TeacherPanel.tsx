import React, { useState } from 'react';
import {
  Copy,
  Check,
  RefreshCw,
  Users,
  QrCode,
  Swords,
  GraduationCap,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { AppView, ArenaParticipant } from '../types/game';

interface TeacherPanelProps {
  isOpen: boolean;
  currentView: AppView;
  roomCode: string;
  shareUrl: string;
  connectedStudentsCount: number;
  liveArenaRoster: ArenaParticipant[];
  onGenerateNewRoom: () => void;
  onOpenQrModal: () => void;
  onJumpToArena: () => void;
  onStopArenaRound: () => void;
  onSwitchToStudentMode: () => void;
}

const VIEW_LABELS: Record<AppView, string> = {
  briefing: 'Briefing',
  lobby: 'Lobby',
  campaign: 'Campaña',
  arena: 'Arena Final',
  report: 'Informe PDF',
};

export const TeacherPanel: React.FC<TeacherPanelProps> = ({
  isOpen,
  currentView,
  roomCode,
  shareUrl,
  connectedStudentsCount,
  liveArenaRoster,
  onGenerateNewRoom,
  onOpenQrModal,
  onJumpToArena,
  onStopArenaRound,
  onSwitchToStudentMode,
}) => {
  const [urlCopied, setUrlCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback failure
      }
      document.body.removeChild(textarea);
    }
    setUrlCopied(true);
    setTimeout(() => setUrlCopied(false), 3000);
  };

  return (
    <section
      aria-label="Panel de Control Docente"
      className="border-b-2 border-amber-400/60 bg-slate-900/95 px-3 sm:px-4 py-2 no-print"
    >
      <div className="max-w-[1360px] mx-auto space-y-1.5">
        {/* Compact Single Adaptive Card: Acceso para el Alumnado (Proyectar o Compartir) */}
        <div className="rounded-xl border-2 border-amber-400/90 bg-slate-950 px-3 py-2 sm:px-3.5 space-y-1.5">
          {/* Top Context + Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-sm font-extrabold text-white truncate">
                Acceso para el Alumnado (Proyectar o Compartir)
              </h2>
              <span className="hidden md:inline text-xs font-mono text-amber-300">
                · {VIEW_LABELS[currentView]}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 font-mono tabular-nums ml-1">
                <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>
                  {connectedStudentsCount}{' '}
                  {connectedStudentsCount === 1 ? 'conectado' : 'conectados'}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {currentView === 'arena' ? (
                <button
                  type="button"
                  onClick={onStopArenaRound}
                  className="arcade-btn min-h-[36px] px-2.5 py-1 rounded-lg border-2 border-rose-400 bg-rose-950/85 hover:bg-rose-500 hover:text-white text-rose-100 text-xs font-bold whitespace-nowrap"
                >
                  Finalizar Ronda 10 min
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onJumpToArena}
                  className="arcade-btn min-h-[36px] px-2.5 py-1 rounded-lg border-2 border-fuchsia-400/70 bg-slate-900 hover:bg-fuchsia-400 hover:text-slate-950 text-fuchsia-200 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Swords className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Iniciar Gran Final (10 min)</span>
                </button>
              )}

              <button
                type="button"
                onClick={onSwitchToStudentMode}
                className="arcade-btn min-h-[36px] px-2.5 py-1 rounded-lg border-2 border-slate-500 bg-slate-900 text-slate-100 hover:bg-slate-800 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <GraduationCap className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
                <span>Volver a Modo Alumno</span>
              </button>
            </div>
          </div>

          {/* Second Row: Room Code + New Room + QR + Read-Only URL + Copy CTA */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 items-center">
            {/* Room Code + Quick Buttons */}
            <div className="lg:col-span-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/45 bg-slate-900/90 px-2.5 py-1">
              <div className="flex items-baseline gap-2">
                <span className="text-[11px] font-semibold text-amber-200 uppercase tracking-wider">
                  Sala
                </span>
                <span className="font-mono text-2xl font-extrabold tracking-[0.2em] text-amber-300 tabular-nums leading-none">
                  {roomCode}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={onGenerateNewRoom}
                  className="arcade-btn min-h-[36px] px-2.5 py-1 rounded-lg border-2 border-amber-400/70 bg-slate-950 hover:bg-amber-400 hover:text-slate-950 text-amber-200 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Generar Nueva Sala</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenQrModal}
                  className="arcade-btn min-h-[36px] px-2.5 py-1 rounded-lg border-2 border-sky-300 bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <QrCode className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Ver QR Gigante</span>
                </button>
              </div>
            </div>

            {/* Read-Only Direct Access URL + 48px Copy Button */}
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 min-w-0">
              <label htmlFor="teacher-share-url-input" className="sr-only">
                URL de acceso directo para los alumnos
              </label>
              <input
                id="teacher-share-url-input"
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 min-w-0 min-h-[44px] px-3 py-1 rounded-lg bg-slate-900 border-2 border-slate-500 text-white font-mono text-xs sm:text-sm font-semibold select-all focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className={`arcade-btn min-h-[48px] px-4 py-1.5 rounded-lg font-extrabold text-xs sm:text-sm border-2 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                  urlCopied
                    ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200'
                }`}
              >
                {urlCopied ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>✓ ¡URL Copiada!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Copiar URL para Alumnos</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Ultra-Compact Live Ranking for Acto Final (only during Arena, never crowds viewport) */}
        {currentView === 'arena' && (
          <div className="rounded-lg border border-purple-400/70 bg-slate-950 px-3 py-2 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-200">
                <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <span>Ranking en Directo · Acto Final (Sala {roomCode})</span>
              </div>
              <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                {liveArenaRoster.length > 0
                  ? `${liveArenaRoster.filter((p) => p.status !== 'eliminado').length}/${liveArenaRoster.length} en combate`
                  : 'Esperando inicio de duelo'}
              </span>
            </div>

            {liveArenaRoster.length === 0 ? (
              <p className="text-[11px] text-slate-400">
                Cuando los alumnos inicien el duelo en la sala {roomCode}, verás aquí su posición, tiempo y puntos en directo.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-1.5 max-h-20 overflow-y-auto pr-0.5">
                {liveArenaRoster.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`rounded-md border px-2 py-1 flex items-center justify-between gap-1.5 text-[11px] ${
                      p.status === 'eliminado'
                        ? 'bg-slate-900/50 border-slate-800 text-slate-400'
                        : p.status === 'penalizado'
                        ? 'bg-pink-950/40 border-pink-500/60 text-pink-100'
                        : 'bg-slate-900 border-slate-700 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="font-mono font-bold text-amber-300 tabular-nums shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="font-semibold truncate">{p.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono tabular-nums shrink-0">
                      <span
                        className={
                          p.status === 'eliminado'
                            ? 'text-red-400'
                            : p.status === 'penalizado'
                            ? 'text-pink-300'
                            : 'text-emerald-300'
                        }
                      >
                        {p.status === 'eliminado'
                          ? 'Elim.'
                          : p.status === 'penalizado'
                          ? '5s'
                          : `${p.timeLeft}s`}
                      </span>
                      <span className="font-bold text-amber-300">{p.score}p</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
