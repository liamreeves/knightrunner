// ─────────────────────────────────────────────────
//  Knight Runner — Zustand Game Store
// ─────────────────────────────────────────────────
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import {
  BoardPosition,
  BoardRow,
  Economy,
  GameMode,
  GameStatus,
  KnightSkin,
  AdState,
  UserPreferences,
  KNIGHT_MOVE_DELTAS,
} from '../types';
import { BOARD_COLS, VISIBLE_ROWS, LOOKAHEAD_ROWS } from '../types';
import {
  initializeBoard,
  generateSolvableRow,
  buildDangerMap,
  isValidKnightMove,
  checkSolvability,
} from '../engine/SolvabilityEngine';
import {
  SCROLL_SPEED_BASE,
  SCROLL_SPEED_INCREMENT,
  MAX_SCROLL_SPEED,
  ROOKBUCKS_PER_SQUARE,
  KNIGHT_SKINS,
  NAKAMULA_REVIVE_COST,
  ROOKBUCKS_REWARDED_AD,
  NAKAMULA_REWARDED_AD,
} from '../constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { recordScore } from '../utils/leaderboard';
import { playSound } from '../hooks/useSoundManager';
import { hapticJump, hapticLand, hapticDeath, hapticHighScore } from '../hooks/useHaptics';

// ─── Interfaces ───────────────────────────────────

interface GameState {
  // Board
  rows: BoardRow[];
  knightPos: BoardPosition;
  highlightSquares: BoardPosition[];   // Squire mode: valid moves
  dangerSquares: BoardPosition[];      // Squire mode: attack overlay

  // Game flow
  status: GameStatus;
  score: number;
  highScore: number;
  furthestRank: number;
  scrollSpeed: number;
  frameTime: number;          // accumulated frame delta (ms)
  lastRankScrolled: number;   // track when to generate new rows
  mode: GameMode;

  // Economy
  economy: Economy;

  // Skins
  equippedSkinId: string;
  ownedSkins: string[];

  // Ads
  ads: AdState;

  // User Preferences (sound / haptics)
  preferences: UserPreferences;

  // Jump animation
  isJumping: boolean;
  jumpTarget: BoardPosition | null;
  jumpProgress: number; // 0 → 1

  // Actions ─────────────────────────────────────────
  initGame: () => void;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  jumpTo: (target: BoardPosition) => void;
  tick: (deltaMs: number) => void;
  triggerDeath: () => void;
  revivePlayer: () => void;
  setMode: (mode: GameMode) => void;
  equipSkin: (skinId: string) => void;
  purchaseSkin: (skinId: string) => boolean;
  awardRookBucks: (amount: number) => void;
  awardNakamula: (amount: number) => void;
  setAdState: (update: Partial<AdState>) => void;
  setPreferences: (update: Partial<UserPreferences>) => void;
  resetAllData: () => Promise<void>;
  loadPersisted: () => Promise<void>;
  savePersisted: () => Promise<void>;
}

// ─── Helper: build highlight/danger lists ─────────

function buildOverlays(
  knightPos: BoardPosition,
  rows: BoardRow[],
): { highlights: BoardPosition[]; dangers: BoardPosition[] } {
  const dangerMap = buildDangerMap(rows);
  const allRanks = rows.map((r) => r.rank);
  const rankMin = Math.min(...allRanks, knightPos.rank - 2);
  const rankMax = Math.max(...allRanks, knightPos.rank + 12);

  const highlights: BoardPosition[] = [];

  // Valid move highlights
  for (const d of KNIGHT_MOVE_DELTAS) {
    const sq: BoardPosition = {
      file: knightPos.file + d.fileDelta,
      rank: knightPos.rank + d.rankDelta,
    };
    if (
      sq.file >= 0 &&
      sq.file < BOARD_COLS &&
      sq.rank >= rankMin &&
      sq.rank <= rankMax &&
      !dangerMap.has(`${sq.file},${sq.rank}`)
    ) {
      highlights.push(sq);
    }
  }

  // Danger squares (attacked)
  const dangers: BoardPosition[] = [];
  for (const row of rows) {
    for (let f = 0; f < BOARD_COLS; f++) {
      if (dangerMap.has(`${f},${row.rank}`)) {
        dangers.push({ file: f, rank: row.rank });
      }
    }
  }

  return { highlights, dangers };
}

// ─── Initial State ────────────────────────────────

const INITIAL_KNIGHT_POS: BoardPosition = { file: 4, rank: 2 };

function createInitialRows(): BoardRow[] {
  return initializeBoard(INITIAL_KNIGHT_POS, VISIBLE_ROWS + LOOKAHEAD_ROWS);
}

// ─── Store ────────────────────────────────────────

export const useGameStore = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    // ── Initial values ─────────────────────────────
    rows: [],
    knightPos: INITIAL_KNIGHT_POS,
    highlightSquares: [],
    dangerSquares: [],

    status: 'idle',
    score: 0,
    highScore: 0,
    furthestRank: 0,
    scrollSpeed: SCROLL_SPEED_BASE,
    frameTime: 0,
    lastRankScrolled: 0,
    mode: 'squire',

    economy: { nakamula: 0, rookBucks: 0 },

    equippedSkinId: 'classic',
    ownedSkins: ['classic'],

    ads: {
      bannerVisible: true,
      interstitialReady: false,
      rewardedReady: false,
      secondLifeAvailable: false,
    },

    preferences: {
      soundEnabled: true,
      hapticsEnabled: true,
    },

    isJumping: false,
    jumpTarget: null,
    jumpProgress: 0,

    // ── Actions ────────────────────────────────────

    initGame: () => {
      const rows = createInitialRows();
      const knightPos = INITIAL_KNIGHT_POS;
      const { mode } = get();
      const overlays =
        mode === 'squire' ? buildOverlays(knightPos, rows) : { highlights: [], dangers: [] };

      set({
        rows,
        knightPos,
        highlightSquares: overlays.highlights,
        dangerSquares: overlays.dangers,
        score: 0,
        furthestRank: 0,
        scrollSpeed: SCROLL_SPEED_BASE,
        frameTime: 0,
        lastRankScrolled: 0,
        isJumping: false,
        jumpTarget: null,
        jumpProgress: 0,
        status: 'idle',
      });
    },

    startGame: () => {
      const { status, initGame } = get();
      if (status === 'idle' || status === 'dead') {
        initGame();
      }
      set({ status: 'playing' });
    },

    pauseGame: () => {
      if (get().status === 'playing') set({ status: 'paused' });
    },

    resumeGame: () => {
      if (get().status === 'paused') set({ status: 'playing' });
    },

    jumpTo: (target: BoardPosition) => {
      const { status, knightPos, rows, mode, isJumping } = get();
      if (status !== 'playing' || isJumping) return;

      const dangerMap = buildDangerMap(rows);

      if (!isValidKnightMove(knightPos, target, dangerMap)) {
        // Invalid tap — warn haptic only
        return;
      }

      // ── Sound + Haptic feedback ─────────────────
      playSound('jump');
      hapticJump();

      // Start jump animation
      set({
        isJumping: true,
        jumpTarget: target,
        jumpProgress: 0,
      });

      // After animation completes (handled by tick), update position
      // The actual position update happens when jumpProgress >= 1
    },

    tick: (deltaMs: number) => {
      const state = get();
      if (state.status !== 'playing') return;

      let {
        rows,
        knightPos,
        score,
        highScore,
        furthestRank,
        scrollSpeed,
        frameTime,
        lastRankScrolled,
        mode,
        isJumping,
        jumpTarget,
        jumpProgress,
        economy,
      } = state;

      // ── Jump animation update ─────────────────────
      let newKnightPos = knightPos;
      let newIsJumping = isJumping;
      let newJumpTarget = jumpTarget;
      let newJumpProgress = jumpProgress;

      if (isJumping && jumpTarget) {
        const JUMP_DURATION_MS = 180;
        newJumpProgress = Math.min(1, jumpProgress + deltaMs / JUMP_DURATION_MS);

        if (newJumpProgress >= 1) {
          // Land
          newKnightPos = jumpTarget;
          newIsJumping = false;
          newJumpTarget = null;
          newJumpProgress = 0;

          // ── Sound + Haptic on land ────────────────
          playSound('land');
          hapticLand();

          // Check if landed on danger
          const dangerMap = buildDangerMap(rows);
          if (dangerMap.has(`${newKnightPos.file},${newKnightPos.rank}`)) {
            get().triggerDeath();
            return;
          }

          // Award points for forward progress
          if (newKnightPos.rank > furthestRank) {
            const ranksMoved = newKnightPos.rank - furthestRank;
            score += ranksMoved * ROOKBUCKS_PER_SQUARE;
            furthestRank = newKnightPos.rank;
            economy = {
              ...economy,
              rookBucks: economy.rookBucks + ranksMoved,
            };
          }
        }
      }

      // ── Board scrolling ───────────────────────────
      frameTime += deltaMs;
      const msPerRank = (1000 / scrollSpeed);

      let newRows = [...rows];
      let newLastRankScrolled = lastRankScrolled;

      while (frameTime >= msPerRank) {
        frameTime -= msPerRank;
        newLastRankScrolled++;

        // Remove oldest row (lowest rank behind the knight)
        const minVisibleRank = newKnightPos.rank - 2;
        newRows = newRows.filter((r) => r.rank >= minVisibleRank);

        // Generate new row ahead
        const maxExistingRank = Math.max(...newRows.map((r) => r.rank));
        const newRank = maxExistingRank + 1;

        const newRow = generateSolvableRow(newRank, newKnightPos, newRows);
        newRows = [...newRows, newRow];

        // Increase speed over time
        scrollSpeed = Math.min(
          scrollSpeed + SCROLL_SPEED_INCREMENT,
          MAX_SCROLL_SPEED,
        );
      }

      // ── Update score ──────────────────────────────
      const newHighScore = Math.max(score, highScore);

      // ── Update overlays (Squire mode) ─────────────
      let newHighlights: BoardPosition[] = [];
      let newDangers: BoardPosition[] = [];

      if (mode === 'squire') {
        const overlays = buildOverlays(newKnightPos, newRows);
        newHighlights = overlays.highlights;
        newDangers = overlays.dangers;
      }

      set({
        rows: newRows,
        knightPos: newKnightPos,
        score,
        highScore: newHighScore,
        furthestRank,
        scrollSpeed,
        frameTime,
        lastRankScrolled: newLastRankScrolled,
        highlightSquares: newHighlights,
        dangerSquares: newDangers,
        isJumping: newIsJumping,
        jumpTarget: newJumpTarget,
        jumpProgress: newJumpProgress,
        economy,
      });
    },

    triggerDeath: () => {
      const { score, highScore, furthestRank } = get();
      const newHigh = Math.max(score, highScore);
      const isNewHigh = score > highScore && score > 0;

      // ── Sound + Haptic ────────────────────────────
      playSound('death');
      hapticDeath();
      if (isNewHigh) hapticHighScore();

      set({
        status: 'dead',
        highScore: newHigh,
        ads: {
          ...get().ads,
          secondLifeAvailable: true,
        },
      });

      // Record to leaderboard asynchronously (fire-and-forget)
      recordScore(score, furthestRank).catch(() => {});

      get().savePersisted();
    },

    revivePlayer: () => {
      const { economy, knightPos, rows } = get();
      if (economy.nakamula < NAKAMULA_REVIVE_COST) return;
      // Revive at a safe square nearby
      const dangerMap = buildDangerMap(rows);
      let safePos = knightPos;

      // Find nearest safe square
      outer: for (let dr = 0; dr <= 3; dr++) {
        for (let df = -3; df <= 3; df++) {
          const candidate: BoardPosition = {
            file: Math.max(0, Math.min(7, knightPos.file + df)),
            rank: knightPos.rank + dr,
          };
          if (!dangerMap.has(`${candidate.file},${candidate.rank}`)) {
            safePos = candidate;
            break outer;
          }
        }
      }

      set({
        status: 'playing',
        knightPos: safePos,
        isJumping: false,
        jumpTarget: null,
        jumpProgress: 0,
        economy: {
          ...economy,
          nakamula: economy.nakamula - NAKAMULA_REVIVE_COST,
        },
        ads: {
          ...get().ads,
          secondLifeAvailable: false,
        },
      });
    },

    setMode: (mode: GameMode) => {
      const { knightPos, rows } = get();
      const overlays =
        mode === 'squire' ? buildOverlays(knightPos, rows) : { highlights: [], dangers: [] };
      set({
        mode,
        highlightSquares: overlays.highlights,
        dangerSquares: overlays.dangers,
      });
    },

    equipSkin: (skinId: string) => {
      const { ownedSkins } = get();
      if (ownedSkins.includes(skinId)) {
        set({ equippedSkinId: skinId });
        get().savePersisted();
      }
    },

    purchaseSkin: (skinId: string): boolean => {
      const { economy, ownedSkins } = get();
      const skin = KNIGHT_SKINS.find((s) => s.id === skinId);
      if (!skin || ownedSkins.includes(skinId)) return false;
      if (economy.nakamula < skin.cost) return false;

      set({
        economy: { ...economy, nakamula: economy.nakamula - skin.cost },
        ownedSkins: [...ownedSkins, skinId],
        equippedSkinId: skinId,
      });
      get().savePersisted();
      return true;
    },

    awardRookBucks: (amount: number) => {
      const { economy } = get();
      set({ economy: { ...economy, rookBucks: economy.rookBucks + amount } });
      // Play coin sound for notable rewards (ad rewards > single-rank ticks)
      if (amount >= 10) playSound('coin');
      get().savePersisted();
    },

    awardNakamula: (amount: number) => {
      const { economy } = get();
      set({ economy: { ...economy, nakamula: economy.nakamula + amount } });
      get().savePersisted();
    },

    setAdState: (update: Partial<AdState>) => {
      set({ ads: { ...get().ads, ...update } });
    },

    setPreferences: (update: Partial<UserPreferences>) => {
      const next = { ...get().preferences, ...update };
      set({ preferences: next });
      get().savePersisted();
    },

    resetAllData: async () => {
      try {
        await AsyncStorage.removeItem('@knight_runner_save');
        await AsyncStorage.removeItem('@knight_runner_leaderboard');
      } catch {}
      set({
        highScore: 0,
        economy: { nakamula: 0, rookBucks: 0 },
        ownedSkins: ['classic'],
        equippedSkinId: 'classic',
        mode: 'squire',
        preferences: { soundEnabled: true, hapticsEnabled: true },
        status: 'idle',
      });
    },

    loadPersisted: async () => {
      try {
        const raw = await AsyncStorage.getItem('@knight_runner_save');
        if (raw) {
          const saved = JSON.parse(raw);
          set({
            highScore: saved.highScore ?? 0,
            economy: saved.economy ?? { nakamula: 0, rookBucks: 0 },
            ownedSkins: saved.ownedSkins ?? ['classic'],
            equippedSkinId: saved.equippedSkinId ?? 'classic',
            mode: saved.mode ?? 'squire',
            preferences: saved.preferences ?? { soundEnabled: true, hapticsEnabled: true },
          });
        }
      } catch (e) {
        console.warn('Failed to load save:', e);
      }
    },

    savePersisted: async () => {
      try {
        const { highScore, economy, ownedSkins, equippedSkinId, mode, preferences } = get();
        await AsyncStorage.setItem(
          '@knight_runner_save',
          JSON.stringify({ highScore, economy, ownedSkins, equippedSkinId, mode, preferences }),
        );
      } catch (e) {
        console.warn('Failed to save:', e);
      }
    },
  })),
);

// ─── Selectors (memoized) ─────────────────────────

export const selectIsPlaying = (s: GameState) => s.status === 'playing';
export const selectKnightSkin = (s: GameState) =>
  KNIGHT_SKINS.find((sk) => sk.id === s.equippedSkinId) ?? KNIGHT_SKINS[0];
export const selectVisibleRows = (s: GameState) => {
  const minRank = s.knightPos.rank - 2;
  const maxRank = s.knightPos.rank + VISIBLE_ROWS;
  return s.rows.filter((r) => r.rank >= minRank && r.rank <= maxRank);
};
