export type AppView = 'briefing' | 'lobby' | 'campaign' | 'arena' | 'report';

export type UserMode = 'alumno' | 'profesor';

export type SessionDuration = 'standard_20' | 'quick_10';

export type WorldId = 1 | 2 | 3 | 4;

export type PhaseKey = 'world_1' | 'world_2' | 'world_3' | 'world_4' | 'arena';

export type DiagramMode =
  | 'glitch_hosts'
  | 'dns_tree_order'
  | 'zones_soa_rr'
  | 'reverse_ptr_mx'
  | 'iis_host_headers'
  | 'cache_cmd'
  | 'axfr_failover'
  | 'forwarders_ddns';

export interface WorldTheme {
  id: WorldId;
  title: string;
  subtitle: string;
  arcadeStyle: string;
  marqueeTag: string;
  gameFlavor: string;
  imagePath: string;
  company: string;
  subnet: string;
  bgHex: string;
  surfaceHex: string;
  borderHex: string;
  primaryAccent: string;
  secondaryAccent: string;
  highlightAccent: string;
  badgeTitle: string;
}

export interface TacticalChoiceChallenge {
  id: string;
  worldId: WorldId;
  type: 'tactical';
  title: string;
  scenario: string;
  diagramMode: DiagramMode;
  terminalLines?: string[];
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface ConceptBlankSegment {
  text?: string;
  blankId?: string;
}

export interface ConceptBuilderChallenge {
  id: string;
  worldId: WorldId;
  type: 'concept_builder';
  title: string;
  scenario: string;
  diagramMode: DiagramMode;
  terminalLines?: string[];
  instruction: string;
  segments: ConceptBlankSegment[];
  answers: Record<string, string>;
  wordBank: string[];
  hint: string;
  explanation: string;
}

export interface CommandDiagnosticChallenge {
  id: string;
  worldId: WorldId;
  type: 'command';
  title: string;
  scenario: string;
  diagramMode: DiagramMode;
  terminalLines?: string[];
  question: string;
  promptPrefix: string;
  acceptedCommands: string[];
  quickAssists: string[];
  hint: string;
  explanation: string;
}

export type CampaignChallenge =
  | TacticalChoiceChallenge
  | ConceptBuilderChallenge
  | CommandDiagnosticChallenge;

export interface ArenaQuestion {
  id: string;
  worldRef: WorldId;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ArenaParticipant {
  id: string;
  name: string;
  isBot: boolean;
  isSelf: boolean;
  timeLeft: number;
  score: number;
  status: 'combate' | 'penalizado' | 'eliminado' | 'ganador';
  correctCount: number;
  streak: number;
}

export interface WorldStats {
  worldId: WorldId;
  completed: boolean;
  correct: number;
  attempts: number;
  errors: number;
  pointsEarned: number;
}

export interface TelemetryData {
  sessionStartMs: number;
  sessionEndMs: number | null;
  lastActivityMs: number;
  idleDeductedMs: number;
  phaseDurationsMs: Record<PhaseKey, number>;
  activePhase: PhaseKey | null;
  activePhaseStartedMs: number | null;
}

export interface FinalResultSummary {
  studentName: string;
  modeUsed: UserMode;
  durationMode: SessionDuration;
  totalScore: number;
  podiumRank: number;
  participants: ArenaParticipant[];
  worldStats: Record<WorldId, WorldStats>;
  telemetry: TelemetryData;
  verificationCode: string;
  completedAtIso: string;
  simulatedByTeacher?: boolean;
}
