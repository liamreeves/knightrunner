// ─────────────────────────────────────────────────
//  Knight Runner — Leaderboard Utility
//  Local top-10 personal scores via AsyncStorage
// ─────────────────────────────────────────────────
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LeaderboardEntry {
  id: string;          // uuid-lite: timestamp + random
  score: number;
  rankReached: number; // furthest board rank
  date: string;        // ISO date string
}

const STORAGE_KEY = '@knight_runner_leaderboard';
const MAX_ENTRIES = 10;

/** Generate a lightweight unique ID without uuid package */
function makeId(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/** Load all leaderboard entries, sorted descending by score */
export async function loadLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: LeaderboardEntry[] = JSON.parse(raw);
    return parsed.sort((a, b) => b.score - a.score);
  } catch {
    return [];
  }
}

/**
 * Record a new score. Inserts into the top-10 if it qualifies.
 * Returns the updated leaderboard (always sorted desc).
 * Returns null if the score didn't make the top-10 and nothing changed.
 */
export async function recordScore(
  score: number,
  rankReached: number,
): Promise<{ board: LeaderboardEntry[]; qualified: boolean; position: number }> {
  if (score <= 0) {
    const board = await loadLeaderboard();
    return { board, qualified: false, position: -1 };
  }

  const existing = await loadLeaderboard();

  const newEntry: LeaderboardEntry = {
    id: makeId(),
    score,
    rankReached,
    date: new Date().toISOString(),
  };

  const merged = [...existing, newEntry]
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_ENTRIES);

  const position = merged.findIndex((e) => e.id === newEntry.id);
  const qualified = position !== -1;

  if (qualified) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // silently swallow storage errors — score still shown in-memory
    }
  }

  return { board: merged, qualified, position };
}

/** Wipe all leaderboard data (used by Settings reset) */
export async function clearLeaderboard(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

/**
 * Returns a display label for a leaderboard position (1-indexed).
 * Positions 1-3 get chess piece icons; the rest get numbered.
 */
export function positionLabel(index: number): string {
  switch (index) {
    case 0: return '♛'; // 1st — Queen
    case 1: return '♜'; // 2nd — Rook
    case 2: return '♝'; // 3rd — Bishop
    default: return `${index + 1}.`;
  }
}

/**
 * Format an ISO date string to a short human-readable form.
 * e.g. "Apr 7, 2026"
 */
export function formatDate(isoString: string): string {
  try {
    if (!isoString) return '—';
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}
