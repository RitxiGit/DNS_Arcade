import { useState, useEffect, useCallback } from 'react';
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
import { TopNavBar } from './components/TopNavBar';
import { ProfessorModal } from './components/ProfessorModal';
import { LobbyView } from './components/LobbyView';
import { CampaignView } from './components/CampaignView';
import { ArenaView } from './components/ArenaView';
import { SummaryReportView } from './components/SummaryReportView';

function createEmptyWorldStats(): Record<WorldId, WorldStats> {
  return {
    1: { worldId: 1, completed: false, correct: 0, attempts: 0, errors: 0, pointsEarned: 0 },
    2: { worldId: 2, completed: false, correct: 0, attempts: 0, errors: 0, pointsEarned: 0 },
    3: { worldId: 3, completed: false, correct: 0, attempts: 0, errors: 0, pointsEarned: 0 },
    4: { worldId: 4, completed: false, correct: 0, attempts: 0, errors: 0, pointsEarned: 0 },
  };
}

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('lobby');
  const [studentName, setStudentName] = useState<string>('');
  const [durationMode, setDurationMode] = useState<SessionDuration>('standard_20');
  const [userMode, setUserMode] = useState<UserMode>('alumno');
  const [profModalOpen, setProfModalOpen] = useState(false);
  const [showAnswersInTeacherMode, setShowAnswersInTeacherMode] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const [currentWorld, setCurrentWorld] = useState<WorldId>(1);
  const [unlockedWorlds, setUnlockedWorlds] = useState<Record<WorldId, boolean>>({
    1: true,
    2: false,
    3: false,
    4: false,
  });
  const [worldStats, setWorldStats] = useState<Record<WorldId, WorldStats>>(
    createEmptyWorldStats
  );

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);

  const [telemetry, setTelemetry] = useState<TelemetryData>(createInitialTelemetry);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [finalSummary, setFinalSummary] = useState<FinalResultSummary | null>(null);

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
  };

  const handleCompleteWorld = (wId: WorldId) => {
    setWorldStats((prev) => ({
      ...prev,
      [wId]: { ...prev[wId], completed: true },
    }));

    if (wId < 4) {
      const nextW = (wId + 1) as WorldId;
      setUnlockedWorlds((prev) => ({ ...prev, [nextW]: true }));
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
    const effectiveName = studentName.trim() || 'Alumno/a SMR';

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

  const handleSimulatePodiumPdf = () => {
    const simulatedScore = Math.max(score, 2450);
    const simulatedParticipants: ArenaParticipant[] = [
      {
        id: 'self',
        name: studentName.trim() || 'Prueba Docente (Top 1)',
        isBot: false,
        isSelf: true,
        timeLeft: 54,
        score: simulatedScore,
        status: 'ganador',
        correctCount: 10,
        streak: 5,
      },
      {
        id: 'bot_1',
        name: 'Lucía_SMR',
        isBot: true,
        isSelf: false,
        timeLeft: 28,
        score: 2120,
        status: 'combate',
        correctCount: 7,
        streak: 2,
      },
      {
        id: 'bot_2',
        name: 'Mateo_Redes',
        isBot: true,
        isSelf: false,
        timeLeft: 12,
        score: 1840,
        status: 'combate',
        correctCount: 6,
        streak: 1,
      },
      {
        id: 'bot_3',
        name: 'Iker_Root',
        isBot: true,
        isSelf: false,
        timeLeft: 0,
        score: 1290,
        status: 'eliminado',
        correctCount: 4,
        streak: 0,
      },
    ];

    setWorldStats({
      1: { worldId: 1, completed: true, correct: 4, attempts: 4, errors: 0, pointsEarned: 650 },
      2: { worldId: 2, completed: true, correct: 4, attempts: 5, errors: 1, pointsEarned: 600 },
      3: { worldId: 3, completed: true, correct: 4, attempts: 4, errors: 0, pointsEarned: 650 },
      4: { worldId: 4, completed: true, correct: 4, attempts: 4, errors: 0, pointsEarned: 550 },
    });

    buildSummaryAndOpenReport(simulatedScore, simulatedParticipants, true);
  };

  const handleRestartFullSession = () => {
    setScore(0);
    setStreak(0);
    setLives(3);
    setUnlockedWorlds({ 1: true, 2: false, 3: false, 4: false });
    setWorldStats(createEmptyWorldStats());
    setTelemetry(createInitialTelemetry());
    setElapsedMs(0);
    setFinalSummary(null);
    setCurrentView('lobby');
  };

  const hasAnyProgress =
    score > 0 ||
    ([1, 2, 3, 4] as WorldId[]).some((id) => worldStats[id].attempts > 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#0F172A] text-slate-100">
      <TopNavBar
        currentView={currentView}
        currentWorld={currentWorld}
        userMode={userMode}
        onRequestProfessorMode={() => setProfModalOpen(true)}
        onSwitchToStudentMode={() => {
          setUserMode('alumno');
          setShowAnswersInTeacherMode(false);
        }}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        score={score}
        streak={streak}
        lives={lives}
        elapsedMs={elapsedMs}
        showAnswersInTeacherMode={showAnswersInTeacherMode}
        onToggleShowAnswers={() => setShowAnswersInTeacherMode((prev) => !prev)}
        onJumpToWorld={handleStartWorld}
        onJumpToArena={handleStartArena}
        onSimulatePodiumPdf={handleSimulatePodiumPdf}
        onGoLobby={() => {
          setTelemetry((prev) => switchTelemetryPhase(prev, null));
          setCurrentView('lobby');
        }}
      />

      <ProfessorModal
        isOpen={profModalOpen}
        onClose={() => setProfModalOpen(false)}
        onSuccess={() => {
          retroAudio.playCoin();
          setUserMode('profesor');
        }}
      />

      <div className="flex-1">
        {currentView === 'lobby' && (
          <LobbyView
            studentName={studentName}
            onChangeStudentName={setStudentName}
            durationMode={durationMode}
            onChangeDurationMode={setDurationMode}
            userMode={userMode}
            unlockedWorlds={unlockedWorlds}
            worldStats={worldStats}
            onStartCampaignWorld={handleStartWorld}
            onStartArena={handleStartArena}
            onOpenReport={handleOpenReportFromLobby}
            hasAnyProgress={hasAnyProgress}
          />
        )}

        {currentView === 'campaign' && (
          <CampaignView
            worldId={currentWorld}
            durationMode={durationMode}
            lives={lives}
            userMode={userMode}
            showAnswersInTeacherMode={showAnswersInTeacherMode}
            onCorrectAnswer={handleCorrectAnswer}
            onWrongAnswer={handleWrongAnswer}
            onRestartWorld={handleRestartWorld}
            onCompleteWorld={handleCompleteWorld}
            onGoToArena={handleStartArena}
          />
        )}

        {currentView === 'arena' && (
          <ArenaView
            studentName={studentName}
            campaignScore={score}
            userMode={userMode}
            showAnswersInTeacherMode={showAnswersInTeacherMode}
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
