import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Skull,
  ArrowRight,
  RotateCcw,
  Lightbulb,
  Terminal,
  Swords,
  Eye,
  Sparkles,
  Lock,
  ArrowLeft,
} from 'lucide-react';
import {
  CampaignChallenge,
  SessionDuration,
  UserMode,
  WorldId,
} from '../types/game';
import {
  WORLD_THEMES,
  getChallengesForWorld,
} from '../data/campaignData';
import { NetworkDiagram } from './NetworkDiagram';
import { ArcadeArtwork } from './ArcadeArtwork';
import { retroAudio } from '../utils/audio';

interface CampaignViewProps {
  worldId: WorldId;
  durationMode: SessionDuration;
  lives: number;
  userMode: UserMode;
  unlockedWorlds: Record<WorldId, boolean>;
  showAnswersInTeacherMode: boolean;
  onCorrectAnswer: (worldId: WorldId, points: number) => void;
  onWrongAnswer: (worldId: WorldId) => void;
  onRestartWorld: (worldId: WorldId) => void;
  onMarkWorldCompleted: (worldId: WorldId) => void;
  onCompleteWorld: (worldId: WorldId) => void;
  onJumpToWorld: (worldId: WorldId) => void;
  onGoToArena: () => void;
  onGoLobby: () => void;
}

export const CampaignView: React.FC<CampaignViewProps> = ({
  worldId,
  durationMode,
  lives,
  userMode,
  unlockedWorlds,
  showAnswersInTeacherMode,
  onCorrectAnswer,
  onWrongAnswer,
  onRestartWorld,
  onMarkWorldCompleted,
  onCompleteWorld,
  onJumpToWorld,
  onGoToArena,
  onGoLobby,
}) => {
  const theme = WORLD_THEMES[worldId];
  const challenges = getChallengesForWorld(
    worldId,
    durationMode === 'quick_10'
  );

  const [challengeIndex, setChallengeIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [filledBlanks, setFilledBlanks] = useState<Record<string, string>>({});
  const [commandInput, setCommandInput] = useState('');
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'error'>('idle');
  const [worldCompletedBanner, setWorldCompletedBanner] = useState(false);

  // Reset local challenge state when world changes
  useEffect(() => {
    setChallengeIndex(0);
    setSelectedOption(null);
    setFilledBlanks({});
    setCommandInput('');
    setFeedbackState('idle');
    setWorldCompletedBanner(false);
  }, [worldId, durationMode]);

  const currentChallenge: CampaignChallenge | undefined = challenges[challengeIndex];

  const resetChallengeInputs = () => {
    setSelectedOption(null);
    setFilledBlanks({});
    setCommandInput('');
    setFeedbackState('idle');
  };

  // Game Over Screen when 3 lives lost
  if (lives <= 0) {
    return (
      <div
        className="flex-1 py-6 px-4 flex items-center justify-center"
        style={{ backgroundColor: theme.bgHex }}
      >
        <div className="max-w-lg w-full rounded-xl border-2 border-red-500 bg-slate-950 p-8 text-center space-y-5 shadow-2xl">
          <div className="mx-auto w-16 h-16 rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center">
            <Skull className="w-9 h-9 text-red-400" aria-hidden="true" />
          </div>
          <h2 className="font-display text-3xl font-extrabold text-white">
            Conexión Perdida (Game Over)
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Has agotado los 3 paquetes de integridad en{' '}
            <strong>{theme.title}</strong>. Repasa las pistas técnicas y reinicia
            este mundo para recuperar tus 3 vidas.
          </p>
          <button
            type="button"
            onClick={() => {
              retroAudio.playLevelStart();
              setChallengeIndex(0);
              resetChallengeInputs();
              onRestartWorld(worldId);
            }}
            className="arcade-btn w-full min-h-[52px] px-6 py-3 rounded-xl bg-red-500 hover:bg-red-400 text-white font-extrabold border-2 border-red-300 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            <span>Reiniciar Mundo {worldId}</span>
          </button>
        </div>
      </div>
    );
  }

  // World Complete Intermission Card
  if (worldCompletedBanner) {
    const isFinalWorld = worldId === 4;
    return (
      <div
        className="flex-1 py-6 px-4 flex items-center justify-center"
        style={{ backgroundColor: theme.bgHex }}
      >
        <div
          className="max-w-xl w-full rounded-xl border-2 bg-slate-950 p-8 text-center space-y-6 shadow-2xl"
          style={{ borderColor: theme.borderHex }}
        >
          <div
            className="mx-auto w-16 h-16 rounded-full border-2 flex items-center justify-center"
            style={{
              backgroundColor: `${theme.primaryAccent}22`,
              borderColor: theme.primaryAccent,
            }}
          >
            <Sparkles
              className="w-8 h-8"
              style={{ color: theme.highlightAccent }}
              aria-hidden="true"
            />
          </div>
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
              Insignia Desbloqueada · {theme.badgeTitle}
            </p>
            <h2 className="font-display text-3xl font-extrabold text-white">
              ¡{theme.title} superado!
            </h2>
            <p className="text-slate-300 text-sm">
              {isFinalWorld
                ? 'Has completado los 4 Mundos Arcade. Ya estás preparado para el Duelo a Muerte en la Arena Final.'
                : `Has estabilizado ${theme.company}. Avanza al Mundo ${worldId + 1} para continuar la campaña.`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {isFinalWorld ? (
              <button
                type="button"
                onClick={() => {
                  retroAudio.playVictory();
                  onGoToArena();
                }}
                className="arcade-btn flex-1 min-h-[52px] px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold border-2 border-emerald-200 flex items-center justify-center gap-2"
              >
                <Swords className="w-5 h-5" aria-hidden="true" />
                <span>Entrar a la Arena Final</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  retroAudio.playLevelStart();
                  onCompleteWorld(worldId);
                }}
                className="arcade-btn flex-1 min-h-[52px] px-6 py-3 rounded-xl font-extrabold border-2 flex items-center justify-center gap-2"
                style={{
                  backgroundColor: theme.primaryAccent,
                  color: '#090D16',
                  borderColor: theme.highlightAccent,
                }}
              >
                <span>Ir al Mundo {worldId + 1}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!currentChallenge) return null;

  const progressPercent = Math.round(
    ((challengeIndex + (feedbackState === 'correct' ? 1 : 0)) / challenges.length) *
      100
  );

  // Handlers for Tactical Multiple Choice
  const handleSelectOption = (idx: number) => {
    if (feedbackState === 'correct') return;
    if (currentChallenge.type !== 'tactical') return;

    setSelectedOption(idx);
    if (idx === currentChallenge.correctIndex) {
      retroAudio.playSuccess();
      setFeedbackState('correct');
      onCorrectAnswer(worldId, 150);
    } else {
      retroAudio.playError();
      setFeedbackState('error');
      onWrongAnswer(worldId);
    }
  };

  // Handlers for DUA Concept Builder
  const handleChipClick = (word: string) => {
    if (feedbackState === 'correct') return;
    if (currentChallenge.type !== 'concept_builder') return;

    retroAudio.playChipClick();
    const blankIds = Object.keys(currentChallenge.answers);
    // Find first empty blank
    const emptyBlank = blankIds.find((bId) => !filledBlanks[bId]);
    if (!emptyBlank) return;

    setFilledBlanks((prev) => ({
      ...prev,
      [emptyBlank]: word,
    }));
    if (feedbackState === 'error') {
      setFeedbackState('idle');
    }
  };

  const handleRemoveBlank = (blankId: string) => {
    if (feedbackState === 'correct') return;
    retroAudio.playChipClick();
    setFilledBlanks((prev) => {
      const next = { ...prev };
      delete next[blankId];
      return next;
    });
    if (feedbackState === 'error') {
      setFeedbackState('idle');
    }
  };

  const handleVerifyConceptBuilder = () => {
    if (currentChallenge.type !== 'concept_builder') return;
    const blankIds = Object.keys(currentChallenge.answers);
    const allMatch = blankIds.every(
      (bId) =>
        (filledBlanks[bId] ?? '').toLowerCase() ===
        currentChallenge.answers[bId].toLowerCase()
    );

    if (allMatch) {
      retroAudio.playSuccess();
      setFeedbackState('correct');
      onCorrectAnswer(worldId, 200);
    } else {
      retroAudio.playError();
      setFeedbackState('error');
      onWrongAnswer(worldId);
    }
  };

  // Handlers for Command Diagnostic
  const handleVerifyCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentChallenge.type !== 'command' || feedbackState === 'correct') return;

    const normalized = commandInput.trim().replace(/\s+/g, ' ').toLowerCase();
    const isMatch = currentChallenge.acceptedCommands.some(
      (cmd) => cmd.toLowerCase() === normalized
    );

    if (isMatch) {
      retroAudio.playSuccess();
      setFeedbackState('correct');
      onCorrectAnswer(worldId, 200);
    } else {
      retroAudio.playError();
      setFeedbackState('error');
      onWrongAnswer(worldId);
    }
  };

  const handleNextChallenge = () => {
    retroAudio.playCoin();
    if (challengeIndex + 1 >= challenges.length) {
      onMarkWorldCompleted(worldId);
      setWorldCompletedBanner(true);
    } else {
      setChallengeIndex((prev) => prev + 1);
      resetChallengeInputs();
    }
  };

  const usedWords = new Set(Object.values(filledBlanks));

  return (
    <div
      className="flex-1 py-3 sm:py-4 px-3 sm:px-4 transition-colors duration-300"
      style={{ backgroundColor: theme.bgHex }}
    >
      <div className="max-w-[1360px] mx-auto space-y-3.5">
        {/* Quick World Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onGoLobby}
              className="min-h-[44px] px-3 py-1.5 rounded-lg border-2 border-slate-600 bg-slate-950/80 hover:bg-slate-800 text-slate-200 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Lobby</span>
            </button>

            {([1, 2, 3, 4] as WorldId[]).map((wId) => {
              const isOpen = userMode === 'profesor' || unlockedWorlds[wId];
              const isCurrent = wId === worldId;
              const wTheme = WORLD_THEMES[wId];
              return (
                <button
                  key={wId}
                  type="button"
                  disabled={!isOpen}
                  onClick={() => {
                    retroAudio.playLevelStart();
                    onJumpToWorld(wId);
                  }}
                  className="min-h-[44px] px-3 py-1.5 rounded-lg border-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: isCurrent ? wTheme.primaryAccent : '#0F172A',
                    color: isCurrent ? '#090D16' : '#E2E8F0',
                    borderColor: isCurrent ? wTheme.highlightAccent : '#475569',
                  }}
                >
                  {!isOpen && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>Mundo {wId}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              retroAudio.playLevelStart();
              onGoToArena();
            }}
            className="min-h-[44px] px-3.5 py-1.5 rounded-lg border-2 border-purple-400/70 bg-purple-950/70 hover:bg-purple-800 text-purple-100 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Swords className="w-4 h-4" aria-hidden="true" />
            <span>Ir a Arena Final</span>
          </button>
        </div>

        {/* World Arcade Cabinet Marquee & Progress */}
        <div
          className="rounded-xl p-3 border-2 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
          style={{
            backgroundColor: theme.surfaceHex,
            borderColor: theme.borderHex,
          }}
        >
          <div className="md:col-span-4">
            <ArcadeArtwork theme={theme} slim />
          </div>

          <div className="md:col-span-5 space-y-1.5">
            <div className="font-arcade text-[10px] sm:text-xs" style={{ color: theme.highlightAccent }}>
              {theme.marqueeTag}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              {theme.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span style={{ color: theme.primaryAccent }}>{theme.company}</span>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span className="font-mono text-slate-300 tabular-nums">
                Reto {challengeIndex + 1} de {challenges.length}
              </span>
            </div>
          </div>

          <div className="md:col-span-3 w-full space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-slate-200 tabular-nums">
              <span>Progreso del Mundo</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${progressPercent}%`,
                  backgroundColor: theme.primaryAccent,
                }}
              />
            </div>
          </div>
        </div>

        {/* Bento Grid 2 Columns Desktop / 1 Column Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Column: Technical Stage (SVG + CMD) */}
          <div className="lg:col-span-5 flex flex-col">
            <NetworkDiagram
              mode={currentChallenge.diagramMode}
              theme={theme}
              terminalLines={currentChallenge.terminalLines}
            />
          </div>

          {/* Right Column: Interactive Challenge */}
          <div
            className="lg:col-span-7 rounded-xl p-4 sm:p-5 border-2 flex flex-col justify-between gap-4"
            style={{
              backgroundColor: theme.surfaceHex,
              borderColor: theme.borderHex,
            }}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-xs font-bold font-mono uppercase tracking-wider"
                  style={{ color: theme.highlightAccent }}
                >
                  {currentChallenge.type === 'tactical'
                    ? 'Tipo A · Test Táctico Rápido'
                    : currentChallenge.type === 'concept_builder'
                    ? 'Tipo B · Constructor de Conceptos DUA'
                    : 'Tipo B · Diagnóstico en Consola CMD'}
                </span>
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                {currentChallenge.title}
              </h2>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed bg-slate-950/60 border border-slate-700/80 rounded-lg p-3.5">
                {currentChallenge.scenario}
              </p>

              {/* Teacher Answer Preview when Modo Profesor + Show Answers active */}
              {userMode === 'profesor' && showAnswersInTeacherMode && (
                <div className="rounded-lg bg-amber-950/70 border-2 border-amber-400 p-3 text-xs text-amber-100 flex items-start gap-2">
                  <Eye className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <strong className="text-amber-300">Solución Docente: </strong>
                    {currentChallenge.type === 'tactical' &&
                      currentChallenge.options[currentChallenge.correctIndex]}
                    {currentChallenge.type === 'concept_builder' &&
                      Object.entries(currentChallenge.answers)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' | ')}
                    {currentChallenge.type === 'command' &&
                      currentChallenge.acceptedCommands[0]}
                  </div>
                </div>
              )}

              {/* TYPE A: Tactical Multiple Choice */}
              {currentChallenge.type === 'tactical' && (
                <div className="space-y-3">
                  <p className="font-semibold text-white text-base">
                    {currentChallenge.question}
                  </p>
                  <div className="grid grid-cols-1 gap-2.5">
                    {currentChallenge.options.map((opt, idx) => {
                      const isPicked = selectedOption === idx;
                      const isCorrect = idx === currentChallenge.correctIndex;
                      const showCorrectHighlight =
                        feedbackState === 'correct' && isCorrect;
                      const showWrongHighlight =
                        feedbackState === 'error' && isPicked && !isCorrect;

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={feedbackState === 'correct'}
                          onClick={() => handleSelectOption(idx)}
                          className={`arcade-btn min-h-[52px] w-full text-left px-4 py-3 rounded-xl border-2 text-sm sm:text-base font-medium flex items-center justify-between gap-3 ${
                            showCorrectHighlight
                              ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                              : showWrongHighlight
                              ? 'bg-red-950/90 border-red-400 text-red-100'
                              : 'bg-slate-950/85 border-slate-600 text-slate-100 hover:border-sky-400 hover:bg-slate-900'
                          }`}
                        >
                          <span className="flex items-start gap-3">
                            <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-800 border border-slate-600 mt-0.5 shrink-0">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span>{opt}</span>
                          </span>
                          {showCorrectHighlight && (
                            <CheckCircle2
                              className="w-5 h-5 text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          {showWrongHighlight && (
                            <AlertTriangle
                              className="w-5 h-5 text-red-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TYPE B: DUA Concept Builder */}
              {currentChallenge.type === 'concept_builder' && (
                <div className="space-y-4">
                  <p className="font-semibold text-white text-base">
                    {currentChallenge.instruction}
                  </p>

                  {/* Guided Sentence with clickable blanks */}
                  <div className="rounded-xl bg-slate-950/90 border-2 border-slate-700 p-4 text-base leading-loose text-slate-100">
                    {currentChallenge.segments.map((seg, i) => {
                      if (seg.text) {
                        return <span key={i}>{seg.text}</span>;
                      }
                      if (seg.blankId) {
                        const val = filledBlanks[seg.blankId];
                        const isCorrectVal =
                          feedbackState === 'correct' ||
                          (feedbackState === 'error' &&
                            val?.toLowerCase() ===
                              currentChallenge.answers[seg.blankId].toLowerCase());
                        const isWrongVal =
                          feedbackState === 'error' &&
                          val &&
                          val.toLowerCase() !==
                            currentChallenge.answers[seg.blankId].toLowerCase();

                        return (
                          <button
                            key={seg.blankId}
                            type="button"
                            onClick={() => val && handleRemoveBlank(seg.blankId!)}
                            className={`inline-flex items-center justify-center min-h-[40px] min-w-[120px] px-3 py-1 mx-1 my-1 rounded-lg border-2 font-mono text-sm font-bold align-middle transition-colors ${
                              val
                                ? isCorrectVal
                                  ? 'bg-emerald-950 border-emerald-400 text-emerald-200'
                                  : isWrongVal
                                  ? 'bg-red-950 border-red-400 text-red-200'
                                  : 'bg-sky-950 border-sky-400 text-sky-200 hover:bg-red-950/60'
                                : 'bg-slate-900 border-dashed border-slate-500 text-slate-400'
                            }`}
                            title={val ? 'Pulsa para quitar concepto' : 'Hueco pendiente'}
                          >
                            {val ?? '_____'}
                          </button>
                        );
                      }
                      return null;
                    })}
                  </div>

                  {/* Clickable Word Bank (DUA) */}
                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Banco de Conceptos Clave (pulsa para rellenar en orden):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {currentChallenge.wordBank.map((word) => {
                        const isUsed = usedWords.has(word);
                        return (
                          <button
                            key={word}
                            type="button"
                            disabled={isUsed || feedbackState === 'correct'}
                            onClick={() => handleChipClick(word)}
                            className={`arcade-btn min-h-[48px] px-4 py-2 rounded-lg border-2 text-sm font-bold transition-colors ${
                              isUsed
                                ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                                : 'bg-slate-950 border-slate-500 text-white hover:border-amber-400 hover:bg-slate-800'
                            }`}
                          >
                            {word}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {feedbackState !== 'correct' && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        disabled={
                          Object.keys(filledBlanks).length <
                          Object.keys(currentChallenge.answers).length
                        }
                        onClick={handleVerifyConceptBuilder}
                        className="arcade-btn min-h-[48px] px-5 py-2.5 rounded-xl font-extrabold text-sm border-2 disabled:opacity-45 disabled:cursor-not-allowed"
                        style={{
                          backgroundColor: theme.primaryAccent,
                          color: '#090D16',
                          borderColor: theme.highlightAccent,
                        }}
                      >
                        Comprobar Definición
                      </button>

                      {Object.keys(filledBlanks).length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setFilledBlanks({});
                            setFeedbackState('idle');
                          }}
                          className="arcade-btn min-h-[48px] px-4 py-2 rounded-xl border-2 border-slate-600 text-slate-200 text-sm font-semibold hover:bg-slate-800"
                        >
                          Limpiar huecos
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TYPE C: Command Diagnostic Input */}
              {currentChallenge.type === 'command' && (
                <form onSubmit={handleVerifyCommand} className="space-y-4">
                  <p className="font-semibold text-white text-base">
                    {currentChallenge.question}
                  </p>

                  <div className="rounded-xl bg-slate-950 border-2 border-slate-600 focus-within:border-sky-400 p-3 flex items-center gap-2 font-mono">
                    <Terminal className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                    <span className="text-slate-400 text-sm shrink-0">
                      {currentChallenge.promptPrefix}
                    </span>
                    <input
                      type="text"
                      value={commandInput}
                      disabled={feedbackState === 'correct'}
                      onChange={(e) => {
                        setCommandInput(e.target.value);
                        if (feedbackState === 'error') setFeedbackState('idle');
                      }}
                      placeholder="Escribe el comando aquí..."
                      className="w-full min-h-[40px] bg-transparent text-emerald-300 focus:outline-none text-sm sm:text-base"
                    />
                  </div>

                  {/* Quick-assist tokens for DUA accessibility */}
                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-slate-300">
                      Asistente rápido de escritura (opcional):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {currentChallenge.quickAssists.map((token) => (
                        <button
                          key={token}
                          type="button"
                          disabled={feedbackState === 'correct'}
                          onClick={() => {
                            retroAudio.playChipClick();
                            setCommandInput((prev) =>
                              prev.trim() ? `${prev.trim()} ${token}` : token
                            );
                          }}
                          className="min-h-[48px] px-3 py-1.5 rounded-lg bg-slate-950 border-2 border-slate-600 hover:border-sky-400 text-slate-200 font-mono text-xs font-bold"
                        >
                          + {token}
                        </button>
                      ))}
                    </div>
                  </div>

                  {feedbackState !== 'correct' && (
                    <button
                      type="submit"
                      disabled={!commandInput.trim()}
                      className="arcade-btn min-h-[48px] px-5 py-2.5 rounded-xl font-extrabold text-sm border-2 disabled:opacity-45"
                      style={{
                        backgroundColor: theme.primaryAccent,
                        color: '#090D16',
                        borderColor: theme.highlightAccent,
                      }}
                    >
                      Ejecutar Comando
                    </button>
                  )}
                </form>
              )}
            </div>

            {/* Redundant Feedback Banner (Icon + Text + Color) */}
            {feedbackState === 'error' && (
              <div
                role="alert"
                className="rounded-lg bg-red-950/90 border border-red-400 p-3 space-y-1.5 shadow-md"
              >
                <div className="flex items-center gap-2 text-red-200 font-bold text-xs sm:text-sm">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
                  <span>¡Paquete perdido (-1 vida)! Pista Inteligente:</span>
                </div>
                <p className="text-xs sm:text-sm text-red-100 leading-snug flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{currentChallenge.hint}</span>
                </p>
              </div>
            )}

            {feedbackState === 'correct' && (
              <div className="rounded-xl bg-emerald-950/90 border-2 border-emerald-400 p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-200 font-extrabold text-base">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>¡Correcto! Paquete entregado con éxito</span>
                </div>
                <p className="text-sm text-emerald-100 leading-relaxed">
                  {currentChallenge.explanation}
                </p>
                <button
                  type="button"
                  onClick={handleNextChallenge}
                  className="arcade-btn min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm border-2 border-emerald-200 flex items-center gap-2"
                >
                  <span>
                    {challengeIndex + 1 >= challenges.length
                      ? `Completar Mundo ${worldId}`
                      : 'Siguiente Reto'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
