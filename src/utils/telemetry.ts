import { PhaseKey, TelemetryData, UserMode } from '../types/game';

export const IDLE_THRESHOLD_MS = 3 * 60 * 1000; // 3 minutes inactivity threshold
export const LAB_MULTIPLIER = 2.2;

export function createInitialTelemetry(): TelemetryData {
  const now = Date.now();
  return {
    sessionStartMs: now,
    sessionEndMs: null,
    lastActivityMs: now,
    idleDeductedMs: 0,
    phaseDurationsMs: {
      world_1: 0,
      world_2: 0,
      world_3: 0,
      world_4: 0,
      arena: 0,
    },
    activePhase: null,
    activePhaseStartedMs: null,
  };
}

export function recordActivity(telemetry: TelemetryData): TelemetryData {
  const now = Date.now();
  const gap = now - telemetry.lastActivityMs;
  let extraIdle = 0;
  if (gap > IDLE_THRESHOLD_MS) {
    extraIdle = gap - IDLE_THRESHOLD_MS;
  }

  return {
    ...telemetry,
    lastActivityMs: now,
    idleDeductedMs: telemetry.idleDeductedMs + extraIdle,
  };
}

export function switchTelemetryPhase(
  telemetry: TelemetryData,
  nextPhase: PhaseKey | null
): TelemetryData {
  const now = Date.now();
  const updatedDurations = { ...telemetry.phaseDurationsMs };

  if (telemetry.activePhase && telemetry.activePhaseStartedMs !== null) {
    const elapsed = Math.max(0, now - telemetry.activePhaseStartedMs);
    updatedDurations[telemetry.activePhase] += elapsed;
  }

  return {
    ...telemetry,
    phaseDurationsMs: updatedDurations,
    activePhase: nextPhase,
    activePhaseStartedMs: nextPhase ? now : null,
  };
}

export function finalizeTelemetry(telemetry: TelemetryData): TelemetryData {
  const closed = switchTelemetryPhase(telemetry, null);
  return {
    ...closed,
    sessionEndMs: Date.now(),
  };
}

export function getNetActiveDurationMs(telemetry: TelemetryData): number {
  const end = telemetry.sessionEndMs ?? Date.now();
  const gross = Math.max(0, end - telemetry.sessionStartMs);
  return Math.max(0, gross - telemetry.idleDeductedMs);
}

export function formatDurationMmSs(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatClockTime(ms: number): string {
  return new Date(ms).toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function generateVerificationCode(
  studentName: string,
  totalScore: number,
  modeUsed: UserMode,
  timestampMs: number
): string {
  const raw = `${studentName.trim().toUpperCase()}|${totalScore}|${modeUsed}|${Math.floor(timestampMs / 1000)}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  const modeTag = modeUsed === 'profesor' ? 'PRF' : 'ALU';
  return `DNS-${modeTag}-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}
