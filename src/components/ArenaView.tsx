import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Swords,
  Users,
  Timer,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Trophy,
  Copy,
  Check,
  Eye,
  Play,
  Radio,
} from 'lucide-react';
import {
  ArenaParticipant,
  ArenaQuestion,
  UserMode,
} from '../types/game';
import { ARENA_QUESTIONS } from '../data/campaignData';
import { retroAudio } from '../utils/audio';

interface ArenaViewProps {
  studentName: string;
  campaignScore: number;
  userMode: UserMode;
  showAnswersInTeacherMode: boolean;
  onFinishArena: (
    arenaScore: number,
    participants: ArenaParticipant[]
  ) => void;
}

type ArenaStage = 'room_setup' | 'fighting' | 'finished';

const INITIAL_BOTS: Array<{ id: string; name: string; skill: number }> = [
  { id: 'bot_lucia', name: 'Lucía_SMR', skill: 0.78 },
  { id: 'bot_mateo', name: 'Mateo_Redes', skill: 0.68 },
  { id: 'bot_nerea', name: 'Nerea_DNS', skill: 0.74 },
  { id: 'bot_iker', name: 'Iker_Root', skill: 0.62 },
];

function randomRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function pickRandomQuestion(excludeId?: string): ArenaQuestion {
  const pool = ARENA_QUESTIONS.filter((q) => q.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)] ?? ARENA_QUESTIONS[0];
}

export const ArenaView: React.FC<ArenaViewProps> = ({
  studentName,
  campaignScore,
  userMode,
  showAnswersInTeacherMode,
  onFinishArena,
}) => {
  const [stage, setStage] = useState<ArenaStage>('room_setup');
  const [roomCode, setRoomCode] = useState<string>(() => randomRoomCode());
  const [joinInput, setJoinInput] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);

  const selfId = useRef(`player_${Math.random().toString(36).slice(2, 8)}`);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const [participants, setParticipants] = useState<ArenaParticipant[]>([]);
  const [remotePeers, setRemotePeers] = useState<Record<string, ArenaParticipant>>({});

  const [currentQuestion, setCurrentQuestion] = useState<ArenaQuestion>(() =>
    pickRandomQuestion()
  );
  const [selfTime, setSelfTime] = useState(60);
  const [selfScore, setSelfScore] = useState(0);
  const [selfStreak, setSelfStreak] = useState(0);
  const [selfCorrect, setSelfCorrect] = useState(0);
  const [selfStatus, setSelfStatus] = useState<'combate' | 'penalizado' | 'eliminado'>('combate');

  // 5-second penalty lockout + mandatory repeat of the exact same question
  const [penaltySeconds, setPenaltySeconds] = useState(0);
  const [lastWrongOption, setLastWrongOption] = useState<number | null>(null);
  const [justAnsweredCorrect, setJustAnsweredCorrect] = useState(false);

  const botTickCounter = useRef(0);

  // Initialize BroadcastChannel for real multi-tab room sync
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(`dns-arcade-room-${roomCode}`);
    channelRef.current = ch;

    ch.onmessage = (event) => {
      const msg = event.data as {
        type: string;
        participant?: ArenaParticipant;
      };
      if (msg.type === 'SYNC_PLAYER' && msg.participant) {
        const p = msg.participant;
        if (p.id !== selfId.current) {
          setRemotePeers((prev) => ({ ...prev, [p.id]: p }));
        }
      }
    };

    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, [roomCode]);

  const broadcastSelf = useCallback(
    (timeVal: number, scoreVal: number, statusVal: ArenaParticipant['status'], correctVal: number, streakVal: number) => {
      const selfParticipant: ArenaParticipant = {
        id: selfId.current,
        name: studentName || 'Alumno SMR',
        isBot: false,
        isSelf: true,
        timeLeft: timeVal,
        score: scoreVal + campaignScore,
        status: statusVal,
        correctCount: correctVal,
        streak: streakVal,
      };
      channelRef.current?.postMessage({
        type: 'SYNC_PLAYER',
        participant: selfParticipant,
      });
    },
    [studentName, campaignScore]
  );

  const startArenaMatch = (customCode?: string) => {
    const activeCode = (customCode ?? roomCode).trim().toUpperCase().slice(0, 4) || randomRoomCode();
    setRoomCode(activeCode);

    const initialBots: ArenaParticipant[] = INITIAL_BOTS.map((b) => ({
      id: b.id,
      name: b.name,
      isBot: true,
      isSelf: false,
      timeLeft: 60,
      score: Math.round(campaignScore * (0.65 + Math.random() * 0.35)),
      status: 'combate',
      correctCount: 0,
      streak: 0,
    }));

    setParticipants(initialBots);
    setSelfTime(60);
    setSelfScore(0);
    setSelfStreak(0);
    setSelfCorrect(0);
    setSelfStatus('combate');
    setPenaltySeconds(0);
    setLastWrongOption(null);
    setJustAnsweredCorrect(false);
    setCurrentQuestion(pickRandomQuestion());
    setStage('fighting');
    retroAudio.playLevelStart();
    broadcastSelf(60, 0, 'combate', 0, 0);
  };

  // Main 1-second Arena Survival Loop (Player clock + Penalty 5s + Bot simulation)
  useEffect(() => {
    if (stage !== 'fighting') return;

    const interval = setInterval(() => {
      botTickCounter.current += 1;

      // 1. Update self clock
      setSelfTime((prev) => {
        const next = Math.max(0, prev - 1);
        if (next === 0) {
          setSelfStatus('eliminado');
        }
        return next;
      });

      // 2. Update 5-second penalty lockout
      setPenaltySeconds((prev) => {
        if (prev <= 1) {
          if (prev === 1) {
            setSelfStatus((st) => (st === 'eliminado' ? 'eliminado' : 'combate'));
            setLastWrongOption(null);
          }
          return 0;
        }
        retroAudio.playTick();
        return prev - 1;
      });

      // 3. Simulate 4 classroom bots fairly
      setParticipants((prevBots) =>
        prevBots.map((bot) => {
          if (bot.status === 'eliminado') return bot;
          let nextTime = Math.max(0, bot.timeLeft - 1);
          let nextScore = bot.score;
          let nextStatus: ArenaParticipant['status'] = bot.status;
          let nextCorrect = bot.correctCount;
          let nextStreak = bot.streak;

          // Bots attempt an answer roughly every 5 seconds
          const botMeta = INITIAL_BOTS.find((b) => b.id === bot.id);
          const skill = botMeta?.skill ?? 0.7;

          if (botTickCounter.current % 5 === 0 && bot.status === 'combate') {
            if (Math.random() < skill) {
              nextTime += 6;
              nextStreak += 1;
              nextCorrect += 1;
              nextScore += 100 + Math.min(3, nextStreak) * 15;
            } else {
              nextStatus = 'penalizado';
              nextStreak = 0;
            }
          } else if (bot.status === 'penalizado' && botTickCounter.current % 5 === 0) {
            nextStatus = 'combate';
          }

          if (nextTime <= 0) {
            nextTime = 0;
            nextStatus = 'eliminado';
          }

          return {
            ...bot,
            timeLeft: nextTime,
            score: nextScore,
            status: nextStatus,
            correctCount: nextCorrect,
            streak: nextStreak,
          };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [stage]);

  // Broadcast self state & detect end of match
  useEffect(() => {
    if (stage !== 'fighting') return;

    broadcastSelf(selfTime, selfScore, selfStatus, selfCorrect, selfStreak);

    const allBotsEliminated =
      participants.length > 0 && participants.every((b) => b.status === 'eliminado');

    if (selfTime <= 0 || allBotsEliminated) {
      setStage('finished');
      if (selfTime > 0) {
        retroAudio.playVictory();
      } else {
        retroAudio.playError();
      }
    }
  }, [
    stage,
    selfTime,
    selfScore,
    selfStatus,
    selfCorrect,
    selfStreak,
    participants,
    broadcastSelf,
  ]);

  // Combine self + remote BroadcastChannel peers + bots sorted for live leaderboard
  const combinedRoster: ArenaParticipant[] = [
    {
      id: selfId.current,
      name: studentName || 'Alumno SMR',
      isBot: false,
      isSelf: true,
      timeLeft: selfTime,
      score: selfScore + campaignScore,
      status: (stage === 'finished' && selfTime > 0
        ? 'ganador'
        : selfStatus) as ArenaParticipant['status'],
      correctCount: selfCorrect,
      streak: selfStreak,
    },
    ...Object.values(remotePeers),
    ...participants,
  ].sort((a, b) => {
    // Alive players rank above eliminated players; then by score + remaining time
    const aAlive = a.status !== 'eliminado' ? 1 : 0;
    const bAlive = b.status !== 'eliminado' ? 1 : 0;
    if (aAlive !== bAlive) return bAlive - aAlive;
    return b.score + b.timeLeft * 5 - (a.score + a.timeLeft * 5);
  });

  const handleAnswerClick = (idx: number) => {
    if (stage !== 'fighting' || penaltySeconds > 0 || selfStatus === 'eliminado' || justAnsweredCorrect) {
      return;
    }

    if (idx === currentQuestion.correctIndex) {
      retroAudio.playSuccess();
      const nextStreak = selfStreak + 1;
      const gained = 110 + Math.min(3, nextStreak) * 20;
      setSelfTime((t) => t + 6);
      setSelfScore((s) => s + gained);
      setSelfStreak(nextStreak);
      setSelfCorrect((c) => c + 1);
      setJustAnsweredCorrect(true);

      setTimeout(() => {
        setJustAnsweredCorrect(false);
        setLastWrongOption(null);
        setCurrentQuestion((prev) => pickRandomQuestion(prev.id));
      }, 650);
    } else {
      // CRITICAL PENALTY MECHANIC: 5-second lockout + mandatory repeat of same question
      retroAudio.playPenalty();
      setLastWrongOption(idx);
      setSelfStreak(0);
      setSelfStatus('penalizado');
      setPenaltySeconds(5);
    }
  };

  const handleCopyRoomCode = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleGoToReport = () => {
    onFinishArena(selfScore, combinedRoster);
  };

  // ================= STAGE 1: ROOM SETUP =================
  if (stage === 'room_setup') {
    return (
      <div className="min-h-[calc(100vh-74px)] bg-[#1E1B4B] py-8 px-4 flex items-center justify-center">
        <div className="max-w-3xl w-full rounded-xl border-2 border-purple-400 bg-slate-950 p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                Acto 2 · Arena Final Multijugador
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
                Duelo a Muerte en Sala Común
              </h1>
            </div>
            <Swords className="w-10 h-10 text-fuchsia-400" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm bg-indigo-950/50 border border-purple-500/40 rounded-xl p-4">
            <div>
              <p className="font-bold text-emerald-300">Reloj inicial: 60s</p>
              <p className="text-xs text-slate-300 mt-1">
                Tu reloj baja cada segundo. Cada acierto suma <strong>+6 segundos</strong>.
              </p>
            </div>
            <div>
              <p className="font-bold text-rose-300">Penalización: 5 segundos</p>
              <p className="text-xs text-slate-300 mt-1">
                Si fallas, bloqueo de 5s para leer la solución y <strong>repetición obligatoria</strong>.
              </p>
            </div>
            <div>
              <p className="font-bold text-sky-300">Sala Local + 4 Rivales</p>
              <p className="text-xs text-slate-300 mt-1">
                Sincronización entre pestañas (BroadcastChannel) + 4 bots de aula anti-cortafuegos.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Create Room */}
            <div className="rounded-xl border-2 border-emerald-400/70 bg-slate-900 p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-white">
                Crear Nueva Sala
              </h2>
              <div className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3">
                <div>
                  <span className="block text-[11px] text-slate-400">
                    Código de Sala (4 caracteres)
                  </span>
                  <span className="font-mono text-2xl font-extrabold tracking-widest text-emerald-300">
                    {roomCode}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRoomCode}
                  className="min-h-[48px] px-3 py-2 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={() => startArenaMatch()}
                className="arcade-btn w-full min-h-[52px] px-4 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold border-2 border-emerald-200 flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5 fill-slate-950" aria-hidden="true" />
                <span>Iniciar Duelo en Sala {roomCode}</span>
              </button>
            </div>

            {/* Join Existing Room */}
            <div className="rounded-xl border-2 border-purple-400/70 bg-slate-900 p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-white">
                Unirse a Sala Existente
              </h2>
              <div>
                <label
                  htmlFor="join-room-code"
                  className="block text-xs text-slate-300 mb-1.5"
                >
                  Introduce el código de 4 caracteres del compañero o profesor
                </label>
                <input
                  id="join-room-code"
                  type="text"
                  maxLength={4}
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                  placeholder="Ej.: A4D9"
                  className="w-full min-h-[48px] px-4 py-2 rounded-lg bg-slate-950 border-2 border-slate-600 focus:border-purple-400 focus:outline-none text-white font-mono text-xl tracking-widest uppercase"
                />
              </div>
              <button
                type="button"
                disabled={joinInput.trim().length < 4}
                onClick={() => startArenaMatch(joinInput.trim().toUpperCase())}
                className="arcade-btn w-full min-h-[52px] px-4 py-3 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-extrabold border-2 border-purple-300 disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Users className="w-5 h-5" aria-hidden="true" />
                <span>Unirse y Combatir</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= STAGE 2 & 3: LIVE FIGHTING OR FINISHED =================
  return (
    <div className="min-h-[calc(100vh-74px)] bg-[#1E1B4B] py-6 px-4">
      <div className="max-w-[1360px] mx-auto space-y-5">
        {/* Top Arena Banner */}
        <div className="rounded-xl border-2 border-purple-400 bg-slate-950/90 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Radio className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <div>
              <span className="text-xs font-mono text-purple-300">
                SALA COMÚN: <strong className="text-white">{roomCode}</strong>
              </span>
              <h1 className="font-display text-xl font-extrabold text-white">
                Arena Final — Supervivencia DNS
              </h1>
            </div>
          </div>

          {/* Giant Self Survival Timer */}
          <div className="flex items-center gap-4">
            <div
              className={`px-4 py-2 rounded-xl border-2 flex items-center gap-2.5 font-mono tabular-nums ${
                selfTime <= 12
                  ? 'bg-red-950 border-red-400 text-red-200'
                  : 'bg-slate-900 border-emerald-400 text-emerald-300'
              }`}
            >
              <Timer className="w-5 h-5" aria-hidden="true" />
              <span className="text-2xl font-extrabold">{selfTime}s</span>
            </div>

            {userMode === 'profesor' && stage === 'fighting' && (
              <button
                type="button"
                onClick={() => setStage('finished')}
                className="min-h-[48px] px-3 py-2 rounded-lg border-2 border-amber-400 bg-amber-400/20 text-amber-200 text-xs font-bold whitespace-nowrap"
              >
                Cerrar Duelo (Docente)
              </button>
            )}
          </div>
        </div>

        {/* Main 2-Column Arena Layout: Question Left/Center + Live Ranking Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 8 cols: Combat Question Card or Match Complete Summary */}
          <div className="lg:col-span-8 rounded-xl border-2 border-emerald-400/70 bg-slate-950 p-5 sm:p-6 space-y-5">
            {stage === 'finished' ? (
              <div className="py-6 text-center space-y-5">
                <div className="mx-auto w-16 h-16 rounded-full bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center">
                  <Trophy className="w-8 h-8 text-amber-300" aria-hidden="true" />
                </div>
                <h2 className="font-display text-3xl font-extrabold text-white">
                  {selfTime > 0
                    ? '¡Victoria en la Arena Final!'
                    : 'Tiempo Agotado en la Arena'}
                </h2>
                <p className="text-slate-300 text-sm max-w-lg mx-auto">
                  Has conseguido <strong>{selfScore} puntos de Arena</strong> con{' '}
                  <strong>{selfCorrect} respuestas correctas</strong>. Pasa al Podio
                  Final para reclamar tu insignia y generar el PDF oficial.
                </p>
                <button
                  type="button"
                  onClick={handleGoToReport}
                  className="arcade-btn min-h-[52px] px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold border-2 border-amber-200 inline-flex items-center gap-2"
                >
                  <Trophy className="w-5 h-5" aria-hidden="true" />
                  <span>Ver Podio, Diploma y PDF</span>
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-purple-300 uppercase">
                    Categoría: {currentQuestion.category}
                  </span>
                  <span className="text-xs font-mono text-emerald-300 tabular-nums">
                    +6s por acierto · Aciertos en Arena: {selfCorrect}
                  </span>
                </div>

                {/* Critical 5-Second Lockout & Mandatory Repeat Alert */}
                {penaltySeconds > 0 && (
                  <div
                    role="alert"
                    className="rounded-xl border-2 border-pink-500 bg-pink-950/85 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-pink-200 font-extrabold text-sm sm:text-base">
                        <ShieldAlert className="w-5 h-5 text-pink-400 shrink-0" aria-hidden="true" />
                        <span>
                          ¡FALLO DE RED! Lee la solución técnica para continuar
                        </span>
                      </div>
                      <span className="font-mono text-xl font-extrabold text-white tabular-nums">
                        {penaltySeconds}s
                      </span>
                    </div>

                    {/* 5s -> 0s Progress Bar */}
                    <div className="h-3 w-full rounded-full bg-slate-950 border border-pink-400/50 overflow-hidden">
                      <div
                        className="h-full bg-pink-500 transition-all duration-700"
                        style={{ width: `${(penaltySeconds / 5) * 100}%` }}
                      />
                    </div>

                    <div className="rounded-lg bg-slate-950/90 border border-emerald-400/60 p-3 text-sm space-y-1">
                      <p className="text-emerald-300 font-bold">
                        Solución correcta:{' '}
                        {currentQuestion.options[currentQuestion.correctIndex]}
                      </p>
                      <p className="text-slate-200 text-xs leading-relaxed">
                        {currentQuestion.explanation}
                      </p>
                    </div>
                    <p className="text-xs text-pink-200 font-semibold">
                      Al terminar los 5 segundos deberás responder correctamente esta
                      misma pregunta para poder avanzar.
                    </p>
                  </div>
                )}

                {userMode === 'profesor' && showAnswersInTeacherMode && (
                  <div className="rounded-lg bg-amber-950/70 border border-amber-400 px-3 py-2 text-xs text-amber-200 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                    <span>
                      <strong>Docente:</strong>{' '}
                      {currentQuestion.options[currentQuestion.correctIndex]}
                    </span>
                  </div>
                )}

                <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                  {currentQuestion.question}
                </h2>

                <div className="grid grid-cols-1 gap-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const isCorrectOption = idx === currentQuestion.correctIndex;
                    const isPenaltyHighlight = penaltySeconds > 0 && isCorrectOption;
                    const isWrongHighlight = penaltySeconds > 0 && lastWrongOption === idx;
                    const isJustRight = justAnsweredCorrect && isCorrectOption;

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={penaltySeconds > 0 || justAnsweredCorrect}
                        onClick={() => handleAnswerClick(idx)}
                        className={`arcade-btn min-h-[52px] w-full text-left px-4 py-3 rounded-xl border-2 text-sm sm:text-base font-medium flex items-center justify-between gap-3 ${
                          isJustRight || isPenaltyHighlight
                            ? 'bg-emerald-950 border-emerald-400 text-emerald-100'
                            : isWrongHighlight
                            ? 'bg-red-950 border-red-500 text-red-200'
                            : penaltySeconds > 0
                            ? 'bg-slate-900 border-slate-700 text-slate-400 cursor-not-allowed'
                            : 'bg-slate-900 border-purple-500/60 text-white hover:border-emerald-400 hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-start gap-3">
                          <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-800 border border-slate-600 mt-0.5 shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </span>

                        {(isJustRight || isPenaltyHighlight) && (
                          <CheckCircle2
                            className="w-5 h-5 text-emerald-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {isWrongHighlight && (
                          <AlertTriangle
                            className="w-5 h-5 text-red-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Right 4 cols: Live Real-Time Leaderboard */}
          <aside className="lg:col-span-4 rounded-xl border-2 border-purple-400/70 bg-slate-950 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-400" aria-hidden="true" />
                <span>Marcador en Vivo</span>
              </h2>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {combinedRoster.filter((p) => p.status !== 'eliminado').length}/
                {combinedRoster.length} activos
              </span>
            </div>

            <div className="space-y-3">
              {combinedRoster.map((player, rankIdx) => {
                const barWidth = Math.min(100, Math.round((player.timeLeft / 75) * 100));
                return (
                  <div
                    key={player.id}
                    className={`rounded-lg p-3 border-2 space-y-2 ${
                      player.isSelf
                        ? 'bg-indigo-950/70 border-emerald-400'
                        : player.status === 'eliminado'
                        ? 'bg-slate-900/50 border-slate-800 opacity-60'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 font-bold text-white truncate">
                        <span className="font-mono text-amber-300 tabular-nums">
                          #{rankIdx + 1}
                        </span>
                        <span className="truncate">
                          {player.name} {player.isSelf ? '(Tú)' : ''}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-amber-300 tabular-nums shrink-0">
                        {player.score} pts
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span
                        className={`font-semibold ${
                          player.status === 'eliminado'
                            ? 'text-red-400'
                            : player.status === 'penalizado'
                            ? 'text-pink-300'
                            : 'text-emerald-300'
                        }`}
                      >
                        {player.status === 'eliminado'
                          ? 'Eliminado'
                          : player.status === 'penalizado'
                          ? 'Penalizado 5s'
                          : player.status === 'ganador'
                          ? 'Superviviente'
                          : 'En combate'}
                      </span>
                      <span className="font-mono text-slate-200 tabular-nums">
                        {player.timeLeft}s
                      </span>
                    </div>

                    <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${barWidth}%`,
                          backgroundColor:
                            player.status === 'eliminado'
                              ? '#EF4444'
                              : player.status === 'penalizado'
                              ? '#EC4899'
                              : '#4ADE80',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
