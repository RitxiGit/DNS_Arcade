import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Swords,
  Users,
  Timer,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Trophy,
  Copy,
  Check,
  Eye,
  Play,
  Radio,
  QrCode,
} from 'lucide-react';
import {
  ArenaParticipant,
  ArenaQuestion,
  UserMode,
} from '../types/game';
import { ARENA_QUESTIONS, WORLD_THEMES } from '../data/campaignData';
import { ArcadeArtwork } from './ArcadeArtwork';
import { retroAudio } from '../utils/audio';
import {
  publishArenaLiveEntry,
  readArenaLiveEntries,
  removeArenaLiveEntry,
  sortArenaRoster,
} from '../utils/arenaSync';

const ARENA_MASTER_SECONDS = 10 * 60; // 10:00 Master Room Clock

function formatMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface ArenaViewProps {
  studentName: string;
  campaignScore: number;
  userMode: UserMode;
  showAnswersInTeacherMode: boolean;
  initialRoomCode?: string;
  autoJoinRoom?: boolean;
  forceStopNonce?: number;
  onRoomCodeChange?: (code: string) => void;
  onOpenQrModal?: () => void;
  onLiveRosterChange?: (roster: ArenaParticipant[]) => void;
  onFinishArena: (
    arenaScore: number,
    participants: ArenaParticipant[]
  ) => void;
}

type ArenaStage = 'room_setup' | 'fighting' | 'finished';
type FinishReason = 'victory' | 'self_timeout' | 'room_timeout' | 'teacher_stop';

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
  initialRoomCode,
  autoJoinRoom,
  forceStopNonce,
  onRoomCodeChange,
  onOpenQrModal,
  onLiveRosterChange,
  onFinishArena,
}) => {
  const [stage, setStage] = useState<ArenaStage>('room_setup');
  const [roomCode, setRoomCode] = useState<string>(
    () => (initialRoomCode && initialRoomCode.length === 4 ? initialRoomCode : randomRoomCode())
  );
  const [joinInput, setJoinInput] = useState<string>(initialRoomCode ?? '');
  const [joinError, setJoinError] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const selfId = useRef(`player_${Math.random().toString(36).slice(2, 8)}`);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const hasAutoJoinedRef = useRef(false);

  const [participants, setParticipants] = useState<ArenaParticipant[]>([]);
  const [remotePeers, setRemotePeers] = useState<Record<string, ArenaParticipant>>({});

  const [currentQuestion, setCurrentQuestion] = useState<ArenaQuestion>(() =>
    pickRandomQuestion()
  );
  const [roomMasterSeconds, setRoomMasterSeconds] = useState(ARENA_MASTER_SECONDS);
  const [finishReason, setFinishReason] = useState<FinishReason>('victory');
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
  const prevStopNonceRef = useRef(forceStopNonce);

  // Initialize BroadcastChannel + localStorage sync for real multi-tab room sync
  useEffect(() => {
    const hydrateFromStorage = () => {
      const stored = readArenaLiveEntries(roomCode);
      const nextMap: Record<string, ArenaParticipant> = {};
      stored.forEach((p) => {
        if (p.id !== selfId.current) {
          nextMap[p.id] = { ...p, isSelf: false };
        }
      });
      setRemotePeers(nextMap);
    };

    hydrateFromStorage();

    let ch: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(`dns-arcade-room-${roomCode}`);
      channelRef.current = ch;

      ch.onmessage = (event) => {
        const msg = event.data as {
          type: string;
          participant?: ArenaParticipant;
        };
        if (msg.type === 'SYNC_PLAYER' && msg.participant) {
          const p = msg.participant;
          if (p.id !== selfId.current) {
            setRemotePeers((prev) => ({
              ...prev,
              [p.id]: { ...p, isSelf: false },
            }));
          }
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === `dns_arcade_arena_live_v1_${roomCode}`) {
        hydrateFromStorage();
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      removeArenaLiveEntry(roomCode, selfId.current);
      ch?.close();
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
      publishArenaLiveEntry(roomCode, { ...selfParticipant, isSelf: false });
      channelRef.current?.postMessage({
        type: 'SYNC_PLAYER',
        participant: selfParticipant,
      });
    },
    [studentName, campaignScore, roomCode]
  );

  const startArenaMatch = (customCode?: string) => {
    const activeCode = (customCode ?? roomCode).trim().toUpperCase().slice(0, 4) || randomRoomCode();
    setRoomCode(activeCode);
    onRoomCodeChange?.(activeCode);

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
    setRoomMasterSeconds(ARENA_MASTER_SECONDS);
    setFinishReason('victory');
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

  // Sync preloaded room code and auto-join when coming from ?sala=XXXX link
  useEffect(() => {
    if (initialRoomCode && stage === 'room_setup') {
      setRoomCode(initialRoomCode);
      setJoinInput(initialRoomCode);
    }
  }, [initialRoomCode, stage]);

  useEffect(() => {
    if (
      autoJoinRoom &&
      initialRoomCode &&
      stage === 'room_setup' &&
      !hasAutoJoinedRef.current
    ) {
      hasAutoJoinedRef.current = true;
      startArenaMatch(initialRoomCode);
    }
  }, [autoJoinRoom, initialRoomCode, stage]);

  // External teacher drawer control to stop the 10-minute Arena round
  useEffect(() => {
    if (forceStopNonce === undefined || forceStopNonce === prevStopNonceRef.current) {
      return;
    }
    prevStopNonceRef.current = forceStopNonce;
    if (stage === 'fighting') {
      setFinishReason('teacher_stop');
      setStage('finished');
      retroAudio.playVictory();
    }
  }, [forceStopNonce, stage]);

  // Main 1-second Arena Survival Loop (10:00 Room Master Clock + Player 60s clock + Penalty 5s + Bots)
  useEffect(() => {
    if (stage !== 'fighting') return;

    const interval = setInterval(() => {
      botTickCounter.current += 1;

      // 0. Update 10:00 Master Room Clock in parallel
      setRoomMasterSeconds((prev) => (prev <= 1 ? 0 : prev - 1));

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

  // Broadcast self state & detect end of match (10:00 room clock, self timeout, or sole survivor)
  useEffect(() => {
    if (stage !== 'fighting') return;

    broadcastSelf(selfTime, selfScore, selfStatus, selfCorrect, selfStreak);

    const opponents = [...participants, ...Object.values(remotePeers)];
    const allOpponentsEliminated =
      participants.length > 0 && opponents.every((b) => b.status === 'eliminado');

    if (roomMasterSeconds <= 0) {
      setFinishReason('room_timeout');
      setStage('finished');
      retroAudio.playVictory();
    } else if (selfTime <= 0) {
      setFinishReason('self_timeout');
      setStage('finished');
      retroAudio.playError();
    } else if (allOpponentsEliminated) {
      setFinishReason('victory');
      setStage('finished');
      retroAudio.playVictory();
    }
  }, [
    stage,
    roomMasterSeconds,
    selfTime,
    selfScore,
    selfStatus,
    selfCorrect,
    selfStreak,
    participants,
    remotePeers,
    broadcastSelf,
  ]);

  // Combine self + remote BroadcastChannel peers + bots sorted for Top 3 by remaining time & score
  const combinedRoster: ArenaParticipant[] = sortArenaRoster([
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
  ]);

  const prevRosterSignatureRef = useRef('');
  useEffect(() => {
    if (!onLiveRosterChange) return;
    const nextList =
      stage === 'fighting' || stage === 'finished' ? combinedRoster : [];
    const signature = nextList
      .map((p) => `${p.id}:${p.timeLeft}:${p.score}:${p.status}`)
      .join('|');
    if (signature !== prevRosterSignatureRef.current) {
      prevRosterSignatureRef.current = signature;
      onLiveRosterChange(nextList);
    }
  });

  useEffect(() => {
    return () => {
      onLiveRosterChange?.([]);
    };
  }, [onLiveRosterChange]);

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

  const arenaSharePath =
    typeof window !== 'undefined'
      ? window.location.pathname.replace(/\/index\.html$/, '/')
      : '/';
  const arenaShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${arenaSharePath}?sala=${roomCode}`
      : `?sala=${roomCode}`;

  const handleCopyRoomCode = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(arenaShareUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = arenaShareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore
      }
      document.body.removeChild(textarea);
    }
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 3000);
  };

  const handleGoToReport = () => {
    onFinishArena(selfScore, combinedRoster);
  };

  // ================= STAGE 1: ROOM SETUP =================
  if (stage === 'room_setup') {
    return (
      <div className="flex-1 bg-[#1E1B4B] py-4 px-3 sm:px-4 flex items-center justify-center">
        <div className="max-w-3xl w-full rounded-xl border-2 border-purple-400 bg-slate-950 p-4 sm:p-6 space-y-4 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
            <div className="md:col-span-7 space-y-1">
              <p className="font-arcade text-[10px] text-emerald-400">
                FINAL WAVE · SPACE INVADERS
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                Acto 2: Arena Final — Duelo a Muerte
              </h1>
            </div>
            <div className="md:col-span-5">
              <ArcadeArtwork theme={WORLD_THEMES[4]} slim />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm bg-indigo-950/50 border border-purple-500/40 rounded-xl p-4">
            <div>
              <p className="font-bold text-purple-300">Reloj Maestro: 10:00</p>
              <p className="text-xs text-slate-300 mt-1">
                Ronda cerrada de 10 min en sala. Si llega a 00:00, el Top 3 se ordena por tiempo restante y puntos.
              </p>
            </div>
            <div>
              <p className="font-bold text-emerald-300">Tu Reloj: 60s (+6s acierto)</p>
              <p className="text-xs text-slate-300 mt-1">
                Tu reloj individual baja cada segundo. Cada acierto suma <strong>+6 segundos</strong>.
              </p>
            </div>
            <div>
              <p className="font-bold text-rose-300">Penalización: 5s + Repetición</p>
              <p className="text-xs text-slate-300 mt-1">
                Si fallas, bloqueo de 5s para leer la solución y <strong>repetición obligatoria</strong>.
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
              <div className="space-y-2">
                <label
                  htmlFor="arena-share-url"
                  className="block text-xs font-semibold text-slate-300"
                >
                  URL directa de acceso para el alumnado
                </label>
                <input
                  id="arena-share-url"
                  type="text"
                  readOnly
                  value={arenaShareUrl}
                  onFocus={(e) => e.target.select()}
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-slate-950 border border-slate-600 text-white font-mono text-xs select-all focus:outline-none focus:border-emerald-400"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className={`arcade-btn flex-1 min-h-[48px] px-3 py-2 rounded-lg border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      copiedUrl
                        ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200'
                    }`}
                  >
                    {copiedUrl ? (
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

                  {onOpenQrModal && (
                    <button
                      type="button"
                      onClick={() => {
                        onRoomCodeChange?.(roomCode);
                        onOpenQrModal();
                      }}
                      className="arcade-btn min-h-[48px] px-3 py-2 rounded-lg border-2 border-sky-300 bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Ver QR Gigante</span>
                    </button>
                  )}
                </div>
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
                  onChange={(e) => {
                    setJoinInput(e.target.value.toUpperCase());
                    if (joinError) setJoinError('');
                  }}
                  placeholder="Ej.: A4D9"
                  className="w-full min-h-[48px] px-4 py-2 rounded-lg bg-slate-950 border-2 border-slate-600 focus:border-purple-400 focus:outline-none text-white font-mono text-xl tracking-widest uppercase"
                />
                {joinError && (
                  <p role="alert" className="mt-2 text-xs font-semibold text-rose-300">
                    {joinError}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  const cleaned = joinInput.trim().toUpperCase();
                  if (cleaned.length < 4) {
                    retroAudio.playError();
                    setJoinError('Escribe los 4 caracteres del código de sala para unirte.');
                    return;
                  }
                  setJoinError('');
                  startArenaMatch(cleaned);
                }}
                className="arcade-btn w-full min-h-[52px] px-4 py-3 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-extrabold border-2 border-purple-300 flex items-center justify-center gap-2"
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
    <div className="flex-1 bg-[#1E1B4B] py-3 sm:py-4 px-3 sm:px-4">
      <div className="max-w-[1360px] mx-auto space-y-3.5">
        {/* Top Arena Banner */}
        <div className="rounded-xl border-2 border-purple-400 bg-slate-950/90 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Radio className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <div>
              <span className="font-arcade text-[10px] text-emerald-300 block mb-1">
                SPACE INVADERS ARENA · SALA {roomCode}
              </span>
              <h1 className="font-display text-xl font-extrabold text-white">
                Duelo de Supervivencia DNS
              </h1>
            </div>
          </div>

          {/* Parallel Master Room Clock (10:00) + Self Survival Timer (60s) */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div
              className={`px-3.5 py-2 rounded-xl border-2 flex items-center gap-2 font-mono tabular-nums ${
                roomMasterSeconds <= 60
                  ? 'bg-amber-950/90 border-amber-400 text-amber-200'
                  : 'bg-slate-900 border-purple-400 text-purple-200'
              }`}
              title="Reloj Maestro de Sala (10:00)"
            >
              <Clock className="w-5 h-5 shrink-0" aria-hidden="true" />
              <div className="leading-tight">
                <span className="block text-[10px] uppercase tracking-wider text-slate-300 font-sans font-bold">
                  Reloj Maestro Sala
                </span>
                <span className="text-xl font-extrabold">{formatMmSs(roomMasterSeconds)}</span>
              </div>
            </div>

            <div
              className={`px-4 py-2 rounded-xl border-2 flex items-center gap-2.5 font-mono tabular-nums ${
                selfTime <= 12
                  ? 'bg-red-950 border-red-400 text-red-200'
                  : 'bg-slate-900 border-emerald-400 text-emerald-300'
              }`}
              title="Tu reloj individual de supervivencia"
            >
              <Timer className="w-5 h-5 shrink-0" aria-hidden="true" />
              <div className="leading-tight">
                <span className="block text-[10px] uppercase tracking-wider text-slate-300 font-sans font-bold">
                  Tu Reloj
                </span>
                <span className="text-2xl font-extrabold">{selfTime}s</span>
              </div>
            </div>

            {userMode === 'profesor' && stage === 'fighting' && (
              <button
                type="button"
                onClick={() => {
                  setFinishReason('teacher_stop');
                  setStage('finished');
                  retroAudio.playVictory();
                }}
                className="min-h-[48px] px-3 py-2 rounded-lg border-2 border-amber-400 bg-amber-400/20 text-amber-200 text-xs font-bold whitespace-nowrap"
              >
                Detener Ronda 10 min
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
                  {finishReason === 'room_timeout'
                    ? '¡Fin de la Gran Final! Reloj Maestro 00:00'
                    : finishReason === 'teacher_stop'
                    ? 'Ronda de 10 min Finalizada por el Docente'
                    : selfTime > 0
                    ? '¡Victoria en la Arena Final!'
                    : 'Tiempo Agotado en la Arena'}
                </h2>
                <p className="text-slate-300 text-sm max-w-lg mx-auto">
                  {finishReason === 'room_timeout' || finishReason === 'teacher_stop'
                    ? 'Clasificación Top 3 ordenada automáticamente por tiempo restante y puntuación. '
                    : ''}
                  Has conseguido <strong>{selfScore} puntos de Arena</strong> con{' '}
                  <strong>{selfCorrect} respuestas correctas</strong>. Pasa al Podio
                  Final para reclamar tu insignia y generar el PDF oficial.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => startArenaMatch(roomCode)}
                    className="arcade-btn min-h-[52px] px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold border-2 border-slate-500 inline-flex items-center gap-2"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>Repetir Duelo</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleGoToReport}
                    className="arcade-btn min-h-[52px] px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold border-2 border-amber-200 inline-flex items-center gap-2"
                  >
                    <Trophy className="w-5 h-5" aria-hidden="true" />
                    <span>Ver Podio, Diploma y PDF</span>
                  </button>
                </div>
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

          {/* Right 4 cols: Compact Live Real-Time Leaderboard */}
          <aside className="lg:col-span-4 rounded-xl border-2 border-purple-400/70 bg-slate-950 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-400" aria-hidden="true" />
                <span>Marcador en Vivo</span>
              </h2>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {combinedRoster.filter((p) => p.status !== 'eliminado').length}/
                {combinedRoster.length} activos
              </span>
            </div>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-0.5">
              {combinedRoster.map((player, rankIdx) => {
                const barWidth = Math.min(100, Math.round((player.timeLeft / 75) * 100));
                return (
                  <div
                    key={player.id}
                    className={`rounded-lg px-2.5 py-2 border space-y-1.5 ${
                      player.isSelf
                        ? 'bg-indigo-950/70 border-emerald-400'
                        : player.status === 'eliminado'
                        ? 'bg-slate-900/50 border-slate-800 opacity-60'
                        : 'bg-slate-900 border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-white truncate">
                        <span className="font-mono text-amber-300 tabular-nums">
                          #{rankIdx + 1}
                        </span>
                        <span className="truncate">
                          {player.name} {player.isSelf ? '(Tú)' : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono tabular-nums shrink-0 text-[11px]">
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
                            ? 'Elim.'
                            : player.status === 'penalizado'
                            ? 'Penal. 5s'
                            : `${player.timeLeft}s`}
                        </span>
                        <span className="font-bold text-amber-300">
                          {player.score} pts
                        </span>
                      </div>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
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
