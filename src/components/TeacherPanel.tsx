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
  Link2,
} from 'lucide-react';
import { AppView, ArenaParticipant } from '../types/game';

export interface ConnectedStudentRankingItem {
  id: string;
  name: string;
  score: number;
  completedWorlds: number;
  phaseLabel: string;
}

interface TeacherPanelProps {
  isOpen: boolean;
  currentView: AppView;
  roomCode: string;
  shareUrl: string;
  connectedStudents: ConnectedStudentRankingItem[];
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

interface Top5Slot {
  id: string;
  rank: number;
  name: string;
  detail: string;
  score: number | null;
  status: 'active' | 'penalty' | 'eliminated' | 'empty';
}

export const TeacherPanel: React.FC<TeacherPanelProps> = ({
  isOpen,
  currentView,
  roomCode,
  shareUrl,
  connectedStudents,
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

  // Build unified Top 5 ranking: prioritize live Arena standings when Arena has participants, otherwise connected students
  const hasArenaRanking = liveArenaRoster.length > 0;
  const top5Slots: Top5Slot[] = Array.from({ length: 5 }, (_, idx) => {
    const rank = idx + 1;
    if (hasArenaRanking) {
      const p = liveArenaRoster[idx];
      if (!p) {
        return {
          id: `empty-${rank}`,
          rank,
          name: 'Libre',
          detail: '—',
          score: null,
          status: 'empty',
        };
      }
      return {
        id: p.id,
        rank,
        name: p.name,
        detail:
          p.status === 'eliminado'
            ? 'Elim.'
            : p.status === 'penalizado'
            ? '5s'
            : `${p.timeLeft}s`,
        score: p.score,
        status:
          p.status === 'eliminado'
            ? 'eliminated'
            : p.status === 'penalizado'
            ? 'penalty'
            : 'active',
      };
    }

    const s = connectedStudents[idx];
    if (!s) {
      return {
        id: `empty-${rank}`,
        rank,
        name: 'Esperando alumno...',
        detail: '—',
        score: null,
        status: 'empty',
      };
    }
    return {
      id: s.id,
      rank,
      name: s.name,
      detail: s.phaseLabel,
      score: s.score,
      status: 'active',
    };
  });

  return (
    <section
      aria-label="Panel de Control Docente"
      className="border-b-2 border-amber-400/60 bg-slate-900/95 px-3 sm:px-4 py-2 no-print"
    >
      <div className="max-w-[1360px] mx-auto rounded-xl border-2 border-amber-400/90 bg-slate-950 px-3 py-2 sm:px-3.5 space-y-2">
        {/* Row 1: Title + Room Code + Connected Count + Room/Mode Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-sm font-extrabold text-white truncate">
                Acceso para el Alumnado (Proyectar o Compartir)
              </h2>
              <span className="hidden lg:inline text-xs font-mono text-amber-300">
                · {VIEW_LABELS[currentView]}
              </span>
            </div>

            <div className="flex items-baseline gap-1.5 rounded-md border border-amber-400/50 bg-slate-900 px-2.5 py-0.5">
              <span className="text-[10px] font-bold text-amber-200 uppercase tracking-wider">
                Sala
              </span>
              <span className="font-mono text-lg sm:text-xl font-extrabold tracking-[0.18em] text-amber-300 tabular-nums leading-none">
                {roomCode}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 font-mono tabular-nums">
              <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                {connectedStudents.length}{' '}
                {connectedStudents.length === 1 ? 'conectado' : 'conectados'}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onGenerateNewRoom}
              className="arcade-btn min-h-[36px] px-2.5 py-1 rounded-lg border-2 border-amber-400/70 bg-slate-900 hover:bg-amber-400 hover:text-slate-950 text-amber-200 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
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

        {/* Row 2: Full-Width High-Contrast Read-Only URL (clearly visible end-to-end) + Copy Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 min-w-0">
          <label
            htmlFor="teacher-share-url-input"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 whitespace-nowrap shrink-0"
          >
            <Link2 className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>URL para alumnos:</span>
          </label>
          <input
            id="teacher-share-url-input"
            type="text"
            readOnly
            value={shareUrl}
            onFocus={(e) => e.target.select()}
            className="flex-1 min-w-0 min-h-[44px] px-3 py-1.5 rounded-lg bg-slate-900 border-2 border-amber-400/60 text-amber-100 font-mono text-xs sm:text-sm font-bold select-all focus:outline-none focus:border-amber-300"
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

        {/* Row 3: Always-Visible Live Top 5 Classification Bar */}
        <div className="pt-1.5 border-t border-slate-800 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 font-bold text-purple-200">
              <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span>
                Clasificación · Los 5 Primeros (Sala {roomCode})
              </span>
            </div>
            <span className="font-mono text-slate-400 tabular-nums">
              {hasArenaRanking
                ? `Arena en directo · ${liveArenaRoster.filter((p) => p.status !== 'eliminado').length}/${liveArenaRoster.length} activos`
                : connectedStudents.length > 0
                ? `${connectedStudents.length} ${connectedStudents.length === 1 ? 'alumno en sala' : 'alumnos en sala'}`
                : 'Comparte la URL superior para ver el Top 5 en directo'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-1.5">
            {top5Slots.map((slot) => (
              <div
                key={slot.id}
                className={`rounded-lg border px-2.5 py-1 flex items-center justify-between gap-1.5 text-xs ${
                  slot.status === 'empty'
                    ? 'bg-slate-900/40 border-slate-800 text-slate-500'
                    : slot.status === 'eliminated'
                    ? 'bg-slate-900/60 border-slate-700 text-slate-400'
                    : slot.status === 'penalty'
                    ? 'bg-pink-950/40 border-pink-500/60 text-pink-100'
                    : slot.rank === 1
                    ? 'bg-amber-950/35 border-amber-400/70 text-white'
                    : slot.rank === 2
                    ? 'bg-slate-900 border-slate-400/60 text-white'
                    : slot.rank === 3
                    ? 'bg-orange-950/30 border-orange-400/60 text-white'
                    : 'bg-slate-900 border-slate-700 text-white'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`font-mono font-extrabold tabular-nums shrink-0 ${
                      slot.rank === 1
                        ? 'text-amber-300'
                        : slot.rank === 2
                        ? 'text-slate-200'
                        : slot.rank === 3
                        ? 'text-orange-300'
                        : 'text-sky-300'
                    }`}
                  >
                    {slot.rank}º
                  </span>
                  <span className="font-semibold truncate">{slot.name}</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono tabular-nums shrink-0 text-[11px]">
                  <span
                    className={
                      slot.status === 'empty'
                        ? 'text-slate-600'
                        : slot.status === 'eliminated'
                        ? 'text-red-400'
                        : slot.status === 'penalty'
                        ? 'text-pink-300'
                        : 'text-emerald-300'
                    }
                  >
                    {slot.detail}
                  </span>
                  {slot.score !== null && (
                    <span className="font-bold text-amber-300">{slot.score}p</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
