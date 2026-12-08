import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AppView,
  ArenaParticipant,
  FinalResultSummary,
  PhaseKey,
  SessionDuration,
  TelemetryData,
  UserMode,
  WorldId,
  WorldStats,
} from './types/game';
import { retroAudio } from './utils/audio';
import {
  createInitialTelemetry,
  finalizeTelemetry,
  generateVerificationCode,
  getNetActiveDurationMs,
  recordActivity,
  switchTelemetryPhase,
} from './utils/telemetry';
import { readArenaLiveEntries, sortArenaRoster } from './utils/arenaSync';
import { TopNavBar } from './components/TopNavBar';
import { TeacherPanel } from './components/TeacherPanel';
import { ProfessorModal } from './components/ProfessorModal';
import { QrModal } from './components/QrModal';
import { BriefingView } from './components/BriefingView';
import { LobbyView } from './components/LobbyView';
import { CampaignView } from './components/CampaignView';
import { ArenaView } from './components/ArenaView';
import { SummaryReportView } from './components/SummaryReportView';

const STORAGE_KEY = 'dns_arcade_progress_v1';
const PRESENCE_STORAGE_KEY = 'dns_arcade_room_presence_v1';
const CAMPAIGN_TOTAL_SECONDS = 20 * 60; // 20:00 closed block
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
  }
  return code;
}

function getRoomCodeFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('sala');
    if (!raw) return null;
    const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    return cleaned.length > 0 ? cleaned : null;
  } catch {
    return null;
  }
}

interface RoomPresenceEntry {
  id: string;
  name: string;
  roomCode: string;
  score: number;
  completedWorlds: number;
  phaseLabel: string;
  updatedAt: number;
}

interface SavedProgress {
  studentName: string;
  unlockedWorlds: Record<WorldId, boolean>;
  worldStats: Record<WorldId, WorldStats>;
  score: number;
}

function createEmptyWorldStats(): Record<WorldId, WorldStats> {
  return {
    1: { worldId: 1, completed: false, correct: 0, attempts: 0, errors: 0, pointsEarned: 0 },
    2: { worldId: 2, completed: false, correct: 0, attempts: 0, errors: 0, pointsEarned: 0 },
    3: { worldId: 3, completed: false, correct: 0, attempts: 0, errors: 0, pointsEarned: 0 },
    4: { worldId: 4, completed: false, correct: 0, attempts: 0, errors: 0, pointsEarned: 0 },
  };
}

function loadSavedProgress(): Partial<SavedProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<SavedProgress>;
  } catch {
    return {};
  }
}

export default function App() {
  const saved = loadSavedProgress();
  const initialUrlRoom = useRef<string | null>(getRoomCodeFromUrl()).current;
  const isRoomFromUrl = Boolean(initialUrlRoom);
  const tabIdRef = useRef(`tab_${Math.random().toString(36).slice(2, 10)}`);

  const [currentView, setCurrentView] = useState<AppView>(() =>
    initialUrlRoom ? 'lobby' : 'briefing'
  );
  const [studentName, setStudentName] = useState<string>(saved.studentName ?? '');
  const durationMode: SessionDuration = 'standard_20';
  const [userMode, setUserMode] = useState<UserMode>('alumno');
  const [profModalOpen, setProfModalOpen] = useState(false);
  const [teacherPanelOpen, setTeacherPanelOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [activeRoomCode, setActiveRoomCode] = useState<string>(
    () => initialUrlRoom ?? generateRoomCode()
  );
  const [connectedStudents, setConnectedStudents] = useState<
    Array<{ id: string; name: string; score: number; completedWorlds: number; phaseLabel: string }>
  >([]);
  const [remoteArenaParticipants, setRemoteArenaParticipants] = useState<
    ArenaParticipant[]
  >([]);
  const [localArenaRoster, setLocalArenaRoster] = useState<ArenaParticipant[]>([]);
  const [showAnswersInTeacherMode, setShowAnswersInTeacherMode] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const [currentWorld, setCurrentWorld] = useState<WorldId>(1);
  const [campaignSessionNonce, setCampaignSessionNonce] = useState(0);
  const [campaignSecondsLeft, setCampaignSecondsLeft] = useState<number>(CAMPAIGN_TOTAL_SECONDS);
  const campaignTimeoutHandledRef = useRef(false);
  const [arenaStopNonce, setArenaStopNonce] = useState(0);
  const [unlockedWorlds, setUnlockedWorlds] = useState<Record<WorldId, boolean>>(
    saved.unlockedWorlds ?? {
      1: true,
      2: false,
      3: false,
      4: false,
    }
  );
  const [worldStats, setWorldStats] = useState<Record<WorldId, WorldStats>>(
    saved.worldStats ?? createEmptyWorldStats()
  );

  const [score, setScore] = useState(saved.score ?? 0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);

  const [telemetry, setTelemetry] = useState<TelemetryData>(createInitialTelemetry);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [finalSummary, setFinalSummary] = useState<FinalResultSummary | null>(null);

  // Persist core progress in localStorage safely
  useEffect(() => {
    try {
      const payload: SavedProgress = {
        studentName,
        unlockedWorlds,
        worldStats,
        score,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [studentName, unlockedWorlds, worldStats, score]);

  // Silent live active elapsed timer + activity listener for >3 min idle deduction
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry((prev) => {
        if (prev.sessionEndMs !== null) return prev;
        setElapsedMs(getNetActiveDurationMs(prev));
        return prev;
      });
    }, 1000);

    const handleUserAction = () => {
      setTelemetry((prev) => {
        if (prev.sessionEndMs !== null) return prev;
        return recordActivity(prev);
      });
    };

    window.addEventListener('pointerdown', handleUserAction);
    window.addEventListener('keydown', handleUserAction);

    return () => {
      clearInterval(interval);
      window.removeEventListener('pointerdown', handleUserAction);
      window.removeEventListener('keydown', handleUserAction);
    };
  }, []);

  // Acto 1 closed 20:00 countdown timer
  useEffect(() => {
    if (currentView !== 'campaign' || lives <= 0) return;

    const timer = setInterval(() => {
      setCampaignSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [currentView, lives]);

  const trimmedStudentName = studentName.trim();
  const isAutoConnected = isRoomFromUrl && trimmedStudentName.length >= 3;
  const shouldPublishPresence =
    userMode === 'alumno' &&
    trimmedStudentName.length >= 3 &&
    (isRoomFromUrl ||
      currentView === 'campaign' ||
      currentView === 'arena' ||
      currentView === 'report');

  const completedWorldsCount = ([1, 2, 3, 4] as WorldId[]).filter(
    (id) => worldStats[id].completed
  ).length;
  const selfPhaseLabel =
    currentView === 'campaign'
      ? `Mundo ${currentWorld}`
      : currentView === 'arena'
      ? 'Arena'
      : currentView === 'report'
      ? 'Finalizado'
      : 'Lobby';

  // Live classroom presence sync for activeRoomCode (BroadcastChannel + localStorage fallback)
  useEffect(() => {
    const tabId = tabIdRef.current;
    const PRESENCE_TTL_MS = 15_000;

    const readPresenceList = () => {
      try {
        const raw = localStorage.getItem(PRESENCE_STORAGE_KEY);
        const map = raw ? (JSON.parse(raw) as Record<string, RoomPresenceEntry>) : {};
        const now = Date.now();
        const pruned: Record<string, RoomPresenceEntry> = {};
        const list: Array<{
          id: string;
          name: string;
          score: number;
          completedWorlds: number;
          phaseLabel: string;
        }> = [];

        Object.values(map).forEach((entry) => {
          if (now - entry.updatedAt <= PRESENCE_TTL_MS) {
            pruned[entry.id] = entry;
            if (entry.roomCode === activeRoomCode) {
              list.push({
                id: entry.id,
                name: entry.name,
                score: entry.score ?? 0,
                completedWorlds: entry.completedWorlds ?? 0,
                phaseLabel: entry.phaseLabel ?? 'Lobby',
              });
            }
          }
        });

        list.sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          if (b.completedWorlds !== a.completedWorlds) return b.completedWorlds - a.completedWorlds;
          return a.name.localeCompare(b.name, 'es');
        });

        localStorage.setItem(PRESENCE_STORAGE_KEY, JSON.stringify(pruned));
        setConnectedStudents(list);
      } catch {
        // Ignore storage errors
      }
    };

    const writeSelfPresence = (present: boolean) => {
      try {
        const raw = localStorage.getItem(PRESENCE_STORAGE_KEY);
        const map = raw ? (JSON.parse(raw) as Record<string, RoomPresenceEntry>) : {};
        if (present) {
          map[tabId] = {
            id: tabId,
            name: trimmedStudentName,
            roomCode: activeRoomCode,
            score,
            completedWorlds: completedWorldsCount,
            phaseLabel: selfPhaseLabel,
            updatedAt: Date.now(),
          };
        } else {
          delete map[tabId];
        }
        localStorage.setItem(PRESENCE_STORAGE_KEY, JSON.stringify(map));
      } catch {
        // Ignore storage errors
      }
      readPresenceList();
    };

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(`dns-arcade-presence-${activeRoomCode}`);
      bc.onmessage = (ev) => {
        const data = ev.data as { type?: string };
        if (data?.type === 'PRESENCE_PING_ALL' && shouldPublishPresence) {
          writeSelfPresence(true);
        } else if (data?.type === 'PRESENCE_UPDATE') {
          readPresenceList();
        }
      };
    }

    writeSelfPresence(shouldPublishPresence);
    bc?.postMessage({ type: 'PRESENCE_UPDATE' });

    if (userMode === 'profesor') {
      bc?.postMessage({ type: 'PRESENCE_PING_ALL' });
    }

    const heartbeat = setInterval(() => {
      if (shouldPublishPresence) {
        writeSelfPresence(true);
        bc?.postMessage({ type: 'PRESENCE_UPDATE' });
      } else {
        readPresenceList();
      }
    }, 2500);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === PRESENCE_STORAGE_KEY) {
        readPresenceList();
      }
    };
    const handleUnload = () => {
      writeSelfPresence(false);
      bc?.postMessage({ type: 'PRESENCE_UPDATE' });
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      clearInterval(heartbeat);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('beforeunload', handleUnload);
      bc?.close();
    };
  }, [
    activeRoomCode,
    shouldPublishPresence,
    trimmedStudentName,
    userMode,
    score,
    completedWorldsCount,
    selfPhaseLabel,
  ]);

  // Live Arena roster observer for Teacher Mode (BroadcastChannel + localStorage)
  useEffect(() => {
    if (userMode !== 'profesor') {
      setRemoteArenaParticipants([]);
      return;
    }

    const syncRemote = () => {
      setRemoteArenaParticipants(readArenaLiveEntries(activeRoomCode));
    };
    syncRemote();

    let ch: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(`dns-arcade-room-${activeRoomCode}`);
      ch.onmessage = (ev) => {
        const msg = ev.data as { type?: string; participant?: ArenaParticipant };
        if (msg.type === 'SYNC_PLAYER' && msg.participant) {
          const incoming = { ...msg.participant, isSelf: false };
          setRemoteArenaParticipants((prev) => {
            const without = prev.filter((p) => p.id !== incoming.id);
            return sortArenaRoster([...without, incoming]);
          });
        }
      };
    }

    const timer = setInterval(syncRemote, 1500);
    const onStorage = (e: StorageEvent) => {
      if (e.key === `dns_arcade_arena_live_v1_${activeRoomCode}`) {
        syncRemote();
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      clearInterval(timer);
      window.removeEventListener('storage', onStorage);
      ch?.close();
    };
  }, [userMode, currentView, activeRoomCode]);

  const teacherArenaRoster =
    localArenaRoster.length > 0 ? localArenaRoster : remoteArenaParticipants;

  const cleanPath =
    typeof window !== 'undefined'
      ? window.location.pathname.replace(/\/index\.html$/, '/')
      : '/';
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${cleanPath}?sala=${activeRoomCode}`
      : `?sala=${activeRoomCode}`;

  const worldIdToPhase = (wId: WorldId): PhaseKey =>
    wId === 1 ? 'world_1' : wId === 2 ? 'world_2' : wId === 3 ? 'world_3' : 'world_4';

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    retroAudio.setMuted(next);
  };

  const handleStartWorld = useCallback((wId: WorldId) => {
    setCurrentWorld(wId);
    setLives(3);
    setCampaignSessionNonce((n) => n + 1);
    setCurrentView('campaign');
    setTelemetry((prev) => switchTelemetryPhase(prev, worldIdToPhase(wId)));
  }, []);

  const handleStartArena = useCallback(() => {
    setCurrentView('arena');
    setTelemetry((prev) => switchTelemetryPhase(prev, 'arena'));
  }, []);

  const handleCorrectAnswer = (wId: WorldId, basePoints: number) => {
    const nextStreak = streak + 1;
    const multiplier = nextStreak >= 4 ? 3 : nextStreak >= 2 ? 2 : 1;
    const gained = basePoints * multiplier;

    setStreak(nextStreak);
    setScore((prev) => prev + gained);
    setWorldStats((prev) => ({
      ...prev,
      [wId]: {
        ...prev[wId],
        correct: prev[wId].correct + 1,
        attempts: prev[wId].attempts + 1,
        pointsEarned: prev[wId].pointsEarned + gained,
      },
    }));
  };

  const handleWrongAnswer = (wId: WorldId) => {
    setStreak(0);
    setLives((prev) => Math.max(0, prev - 1));
    setWorldStats((prev) => ({
      ...prev,
      [wId]: {
        ...prev[wId],
        attempts: prev[wId].attempts + 1,
        errors: prev[wId].errors + 1,
      },
    }));
  };

  const handleRestartWorld = (wId: WorldId) => {
    setLives(3);
    setStreak(0);
    setCurrentWorld(wId);
    setCampaignSessionNonce((n) => n + 1);
  };

  const handleMarkWorldCompleted = useCallback((wId: WorldId) => {
    setWorldStats((prev) => ({
      ...prev,
      [wId]: { ...prev[wId], completed: true },
    }));
    if (wId < 4) {
      const nextW = (wId + 1) as WorldId;
      setUnlockedWorlds((prev) => ({ ...prev, [nextW]: true }));
    }
  }, []);

  const handleCompleteWorld = (wId: WorldId) => {
    handleMarkWorldCompleted(wId);
    if (wId < 4) {
      const nextW = (wId + 1) as WorldId;
      handleStartWorld(nextW);
    }
  };

  const buildSummaryAndOpenReport = (
    totalFinalScore: number,
    participants: ArenaParticipant[],
    simulatedByTeacher = false
  ) => {
    const closedTelemetry = finalizeTelemetry(telemetry);
    setTelemetry(closedTelemetry);

    const selfIdx = participants.findIndex((p) => p.isSelf);
    const rank = selfIdx >= 0 ? selfIdx + 1 : 1;
    const nowMs = Date.now();
    const effectiveName =
      studentName.trim() ||
      (userMode === 'profesor' ? 'Docente (Sesión Prueba)' : 'Alumno/a SMR');

    setFinalSummary({
      studentName: effectiveName,
      modeUsed: userMode,
      durationMode,
      totalScore: totalFinalScore,
      podiumRank: rank,
      participants,
      worldStats,
      telemetry: closedTelemetry,
      verificationCode: generateVerificationCode(
        effectiveName,
        totalFinalScore,
        userMode,
        nowMs
      ),
      completedAtIso: new Date(nowMs).toISOString(),
      simulatedByTeacher,
    });
    setCurrentView('report');
  };

  const handleFinishArena = (arenaScore: number, participants: ArenaParticipant[]) => {
    const total = score + arenaScore;
    setScore(total);
    setWorldStats((prev) => ({
      ...prev,
      4: { ...prev[4], completed: true },
    }));
    buildSummaryAndOpenReport(total, participants);
  };

  const handleOpenReportFromLobby = () => {
    const fallbackParticipants: ArenaParticipant[] = [
      {
        id: 'self',
        name: studentName.trim() || 'Alumno/a SMR',
        isBot: false,
        isSelf: true,
        timeLeft: 42,
        score,
        status: 'ganador',
        correctCount: 0,
        streak,
      },
      {
        id: 'bot_1',
        name: 'Lucía_SMR',
        isBot: true,
        isSelf: false,
        timeLeft: 18,
        score: Math.max(200, Math.round(score * 0.82)),
        status: 'combate',
        correctCount: 4,
        streak: 1,
      },
      {
        id: 'bot_2',
        name: 'Mateo_Redes',
        isBot: true,
        isSelf: false,
        timeLeft: 0,
        score: Math.max(150, Math.round(score * 0.68)),
        status: 'eliminado',
        correctCount: 3,
        streak: 0,
      },
      {
        id: 'bot_3',
        name: 'Nerea_DNS',
        isBot: true,
        isSelf: false,
        timeLeft: 0,
        score: Math.max(100, Math.round(score * 0.55)),
        status: 'eliminado',
        correctCount: 2,
        streak: 0,
      },
    ];
    buildSummaryAndOpenReport(score, fallbackParticipants);
  };

  const handleRestartFullSession = () => {
    setScore(0);
    setStreak(0);
    setLives(3);
    campaignTimeoutHandledRef.current = false;
    setCampaignSecondsLeft(CAMPAIGN_TOTAL_SECONDS);
    setUnlockedWorlds({ 1: true, 2: false, 3: false, 4: false });
    setWorldStats(createEmptyWorldStats());
    setTelemetry(createInitialTelemetry());
    setElapsedMs(0);
    setFinalSummary(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setCurrentView('lobby');
  };

  // Auto-close Campaign at 00:00 preserving all earned points
  useEffect(() => {
    if (
      currentView === 'campaign' &&
      campaignSecondsLeft <= 0 &&
      !campaignTimeoutHandledRef.current
    ) {
      campaignTimeoutHandledRef.current = true;
      retroAudio.playError();
      handleOpenReportFromLobby();
    }
  }, [currentView, campaignSecondsLeft]);

  const hasAnyProgress =
    score > 0 ||
    ([1, 2, 3, 4] as WorldId[]).some((id) => worldStats[id].attempts > 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#0F172A] text-slate-100">
      <TopNavBar
        currentView={currentView}
        currentWorld={currentWorld}
        userMode={userMode}
        teacherPanelOpen={teacherPanelOpen}
        onToggleTeacherPanel={() => setTeacherPanelOpen((prev) => !prev)}
        onRequestProfessorMode={() => setProfModalOpen(true)}
        onSwitchToStudentMode={() => {
          setUserMode('alumno');
          setTeacherPanelOpen(false);
          setQrModalOpen(false);
          setShowAnswersInTeacherMode(false);
        }}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        score={score}
        streak={streak}
        lives={lives}
        elapsedMs={elapsedMs}
        campaignSecondsLeft={campaignSecondsLeft}
        onGoLobby={() => {
          setTelemetry((prev) => switchTelemetryPhase(prev, null));
          setCurrentView('lobby');
        }}
        onGoBriefing={() => {
          setTelemetry((prev) => switchTelemetryPhase(prev, null));
          setCurrentView('briefing');
        }}
      />

      {userMode === 'profesor' && (
        <TeacherPanel
          isOpen={teacherPanelOpen}
          currentView={currentView}
          roomCode={activeRoomCode}
          shareUrl={shareUrl}
          connectedStudents={connectedStudents}
          liveArenaRoster={teacherArenaRoster}
          onGenerateNewRoom={() => {
            retroAudio.playChipClick();
            setActiveRoomCode(generateRoomCode());
          }}
          onOpenQrModal={() => {
            retroAudio.playChipClick();
            setQrModalOpen(true);
          }}
          onJumpToArena={() => {
            handleStartArena();
          }}
          onStopArenaRound={() => {
            setArenaStopNonce((n) => n + 1);
          }}
          onSwitchToStudentMode={() => {
            setUserMode('alumno');
            setTeacherPanelOpen(false);
            setQrModalOpen(false);
            setShowAnswersInTeacherMode(false);
          }}
        />
      )}

      <ProfessorModal
        isOpen={profModalOpen}
        onClose={() => setProfModalOpen(false)}
        onSuccess={() => {
          retroAudio.playCoin();
          setUserMode('profesor');
          setTeacherPanelOpen(true);
        }}
      />

      <QrModal
        isOpen={qrModalOpen}
        roomCode={activeRoomCode}
        shareUrl={shareUrl}
        connectedStudentsCount={connectedStudents.length}
        onClose={() => setQrModalOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {currentView === 'briefing' && (
          <BriefingView
            hasSavedProgress={hasAnyProgress}
            onContinueToLobby={() => setCurrentView('lobby')}
          />
        )}

        {currentView === 'lobby' && (
          <LobbyView
            studentName={studentName}
            onChangeStudentName={setStudentName}
            userMode={userMode}
            isTeacherPanelOpen={userMode === 'profesor' && teacherPanelOpen}
            activeRoomCode={activeRoomCode}
            isRoomFromUrl={isRoomFromUrl}
            isAutoConnected={isAutoConnected}
            unlockedWorlds={unlockedWorlds}
            worldStats={worldStats}
            onStartCampaignWorld={handleStartWorld}
            onStartArena={handleStartArena}
            onOpenBriefing={() => setCurrentView('briefing')}
            onResetProgress={handleRestartFullSession}
            hasAnyProgress={hasAnyProgress}
          />
        )}

        {currentView === 'campaign' && (
          <CampaignView
            key={`${currentWorld}-${campaignSessionNonce}`}
            worldId={currentWorld}
            durationMode={durationMode}
            lives={lives}
            userMode={userMode}
            unlockedWorlds={unlockedWorlds}
            showAnswersInTeacherMode={showAnswersInTeacherMode}
            onCorrectAnswer={handleCorrectAnswer}
            onWrongAnswer={handleWrongAnswer}
            onRestartWorld={handleRestartWorld}
            onMarkWorldCompleted={handleMarkWorldCompleted}
            onCompleteWorld={handleCompleteWorld}
            onJumpToWorld={handleStartWorld}
            onGoToArena={handleStartArena}
            onGoLobby={() => {
              setTelemetry((prev) => switchTelemetryPhase(prev, null));
              setCurrentView('lobby');
            }}
          />
        )}

        {currentView === 'arena' && (
          <ArenaView
            studentName={
              studentName.trim() ||
              (userMode === 'profesor' ? 'Docente (Sesión Prueba)' : 'Alumno/a SMR')
            }
            campaignScore={score}
            userMode={userMode}
            showAnswersInTeacherMode={showAnswersInTeacherMode}
            initialRoomCode={activeRoomCode}
            autoJoinRoom={isAutoConnected}
            forceStopNonce={arenaStopNonce}
            onRoomCodeChange={setActiveRoomCode}
            onLiveRosterChange={setLocalArenaRoster}
            onOpenQrModal={() => {
              retroAudio.playChipClick();
              setQrModalOpen(true);
            }}
            onFinishArena={handleFinishArena}
          />
        )}

        {currentView === 'report' && finalSummary && (
          <SummaryReportView
            summary={finalSummary}
            onRestartSession={handleRestartFullSession}
            onBackToLobby={() => setCurrentView('lobby')}
          />
        )}
      </div>
    </div>
  );
}
