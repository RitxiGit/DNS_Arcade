import { ArenaParticipant } from '../types/game';

const ARENA_LIVE_PREFIX = 'dns_arcade_arena_live_v1_';
const ARENA_TTL_MS = 12_000;

interface StoredArenaEntry {
  participant: ArenaParticipant;
  updatedAt: number;
}

export function sortArenaRoster(list: ArenaParticipant[]): ArenaParticipant[] {
  return [...list].sort((a, b) => {
    const aAlive = a.status !== 'eliminado' ? 1 : 0;
    const bAlive = b.status !== 'eliminado' ? 1 : 0;
    if (aAlive !== bAlive) return bAlive - aAlive;
    if (b.timeLeft !== a.timeLeft) return b.timeLeft - a.timeLeft;
    return b.score - a.score;
  });
}

export function publishArenaLiveEntry(roomCode: string, participant: ArenaParticipant): void {
  try {
    const key = `${ARENA_LIVE_PREFIX}${roomCode}`;
    const raw = localStorage.getItem(key);
    const map = raw ? (JSON.parse(raw) as Record<string, StoredArenaEntry>) : {};
    const now = Date.now();

    const pruned: Record<string, StoredArenaEntry> = {};
    Object.values(map).forEach((entry) => {
      if (now - entry.updatedAt <= ARENA_TTL_MS) {
        pruned[entry.participant.id] = entry;
      }
    });

    pruned[participant.id] = {
      participant,
      updatedAt: now,
    };

    localStorage.setItem(key, JSON.stringify(pruned));
  } catch {
    // Ignore storage quota errors
  }
}

export function removeArenaLiveEntry(roomCode: string, participantId: string): void {
  try {
    const key = `${ARENA_LIVE_PREFIX}${roomCode}`;
    const raw = localStorage.getItem(key);
    if (!raw) return;
    const map = JSON.parse(raw) as Record<string, StoredArenaEntry>;
    delete map[participantId];
    localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function readArenaLiveEntries(roomCode: string): ArenaParticipant[] {
  try {
    const key = `${ARENA_LIVE_PREFIX}${roomCode}`;
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const map = JSON.parse(raw) as Record<string, StoredArenaEntry>;
    const now = Date.now();
    const pruned: Record<string, StoredArenaEntry> = {};
    const active: ArenaParticipant[] = [];

    Object.values(map).forEach((entry) => {
      if (now - entry.updatedAt <= ARENA_TTL_MS) {
        pruned[entry.participant.id] = entry;
        active.push(entry.participant);
      }
    });

    localStorage.setItem(key, JSON.stringify(pruned));
    return sortArenaRoster(active);
  } catch {
    return [];
  }
}
