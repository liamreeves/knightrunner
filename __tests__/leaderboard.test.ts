// ─────────────────────────────────────────────────
//  Knight Runner — Leaderboard utility tests
// ─────────────────────────────────────────────────

// Inline mock so we have direct references to the jest.fn() instances.
// The moduleNameMapper still provides the module; we override here for control.
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(() => Promise.resolve(null)),
    setItem: jest.fn(() => Promise.resolve()),
    removeItem: jest.fn(() => Promise.resolve()),
  },
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadLeaderboard,
  recordScore,
  clearLeaderboard,
  positionLabel,
  formatDate,
  LeaderboardEntry,
} from '../src/utils/leaderboard';

// ── helpers ───────────────────────────────────────

function makeEntry(score: number, rank: number, daysAgo = 0): LeaderboardEntry {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return {
    id: `${score}-${rank}-${d.toISOString()}`,
    score,
    rankReached: rank,
    date: d.toISOString(),
  };
}

beforeEach(() => {
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
  (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
  (AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined);
});

afterEach(() => {
  jest.clearAllMocks();
});

// ── loadLeaderboard ───────────────────────────────

describe('loadLeaderboard', () => {
  it('returns empty array when storage is null', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);
    const result = await loadLeaderboard();
    expect(result).toEqual([]);
  });

  it('returns parsed and descending-sorted entries', async () => {
    const entries: LeaderboardEntry[] = [
      makeEntry(100, 5),
      makeEntry(500, 20),
      makeEntry(250, 10),
    ];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify(entries));
    const result = await loadLeaderboard();
    expect(result[0].score).toBe(500);
    expect(result[1].score).toBe(250);
    expect(result[2].score).toBe(100);
  });

  it('returns empty array on malformed JSON', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce('{not valid json');
    const result = await loadLeaderboard();
    expect(result).toEqual([]);
  });
});

// ── recordScore ────────────────────────────────────

describe('recordScore', () => {
  it('adds a new entry to an empty leaderboard and qualifies', async () => {
    const { board, qualified, position } = await recordScore(42, 3);
    expect(qualified).toBe(true);
    expect(position).toBe(0);
    expect(board).toHaveLength(1);
    expect(board[0].score).toBe(42);
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
  });

  it('inserts into correct sorted position', async () => {
    const existing: LeaderboardEntry[] = [
      makeEntry(800, 30),
      makeEntry(600, 25),
      makeEntry(400, 18),
    ];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(existing));

    const { board, position } = await recordScore(700, 28);
    expect(position).toBe(1);           // 800 > 700 > 600 > 400
    expect(board[0].score).toBe(800);
    expect(board[1].score).toBe(700);
    expect(board[2].score).toBe(600);
    expect(board[3].score).toBe(400);
  });

  it('caps leaderboard at 10 entries and drops the lowest', async () => {
    const existing: LeaderboardEntry[] = Array.from({ length: 10 }, (_, i) =>
      makeEntry(1000 - i * 50, 40 - i, i),
    );
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(existing));

    const lowestExisting = existing[9].score; // 550
    const newScore = lowestExisting + 10;     // 560 — displaces last entry
    const { board, qualified } = await recordScore(newScore, 22);

    expect(qualified).toBe(true);
    expect(board).toHaveLength(10);
    expect(board.find((e) => e.score === newScore)).toBeTruthy();
    expect(board.find((e) => e.score === lowestExisting)).toBeFalsy();
  });

  it('does not qualify a score below all 10 existing entries', async () => {
    const existing: LeaderboardEntry[] = Array.from({ length: 10 }, (_, i) =>
      makeEntry(1000 - i * 50, 40 - i, i),
    );
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(existing));

    const belowAll = 100; // lower than minimum existing score (550)
    const { board, qualified } = await recordScore(belowAll, 2);

    expect(qualified).toBe(false);
    expect(board).toHaveLength(10);
    expect(board.find((e) => e.score === belowAll)).toBeFalsy();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });

  it('qualifies when board has fewer than 10 entries regardless of score', async () => {
    const existing: LeaderboardEntry[] = Array.from({ length: 5 }, (_, i) =>
      makeEntry(1000 - i * 50, 40 - i, i),
    );
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(existing));

    const { qualified, board } = await recordScore(1, 1);
    expect(qualified).toBe(true);
    expect(board).toHaveLength(6);
  });
});

// ── clearLeaderboard ──────────────────────────────

describe('clearLeaderboard', () => {
  it('calls removeItem with the leaderboard key', async () => {
    await clearLeaderboard();
    expect(AsyncStorage.removeItem).toHaveBeenCalledTimes(1);
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@knight_runner_leaderboard');
  });
});

// ── positionLabel ──────────────────────────────────

describe('positionLabel', () => {
  it('returns ♛ for index 0 (1st place)', () => {
    expect(positionLabel(0)).toBe('♛');
  });

  it('returns ♜ for index 1 (2nd place)', () => {
    expect(positionLabel(1)).toBe('♜');
  });

  it('returns ♝ for index 2 (3rd place)', () => {
    expect(positionLabel(2)).toBe('♝');
  });

  it('returns "4." for index 3', () => {
    expect(positionLabel(3)).toBe('4.');
  });

  it('returns "10." for index 9', () => {
    expect(positionLabel(9)).toBe('10.');
  });
});

// ── formatDate ────────────────────────────────────

describe('formatDate', () => {
  it('formats an ISO date string to human-readable form', () => {
    const iso = '2025-12-25T10:00:00.000Z';
    const result = formatDate(iso);
    // Shape check: "Dec 25, 2025" or similar
    expect(result).toMatch(/\w+ \d+, 2025/);
  });

  it('returns "—" for an empty string', () => {
    expect(formatDate('')).toBe('—');
  });

  it('returns "—" for an invalid date string', () => {
    expect(formatDate('not-a-date')).toBe('—');
  });
});
