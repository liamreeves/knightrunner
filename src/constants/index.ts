// ─────────────────────────────────────────────────
//  Knight Runner — Constants
// ─────────────────────────────────────────────────
import { KnightSkin } from '../types';

// ── Visual / Layout ──────────────────────────────
export const SQUARE_SIZE = 44;          // px per square
export const BOARD_WIDTH = SQUARE_SIZE * 8; // 352px
export const SCROLL_SPEED_BASE = 1.8;   // squares per second
export const SCROLL_SPEED_INCREMENT = 0.0005; // per point scored
export const MAX_SCROLL_SPEED = 6;

// ── Colors ───────────────────────────────────────
export const COLORS = {
  bg: '#0a0a1a',
  boardLight: '#c8b560',
  boardDark: '#7a5c2e',
  boardHighlight: '#44ff99',
  boardDanger: '#ff3344',
  boardKnight: '#00aaff',
  boardAttacked: 'rgba(255,51,68,0.45)',
  boardSafe: 'rgba(68,255,153,0.30)',
  uiPrimary: '#f0d060',
  uiSecondary: '#a080ff',
  uiText: '#ffffff',
  uiDim: '#888899',
  nakamula: '#ffd700',
  rookBucks: '#40c0ff',
  danger: '#ff3344',
  safe: '#44ff99',
} as const;

// ── Economy ──────────────────────────────────────
export const ROOKBUCKS_PER_SQUARE = 1;
export const ROOKBUCKS_PER_100 = 10;  // bonus milestone
export const NAKAMULA_REVIVE_COST = 10;
export const ROOKBUCKS_REWARDED_AD = 50;
export const NAKAMULA_REWARDED_AD = 5;

// ── Solvability Engine ───────────────────────────
export const LOOKAHEAD_DEPTH = 2;         // Move 1 + Move 2
export const BUFFER_LOOKAHEAD = 1;        // The 0.5 buffer check
export const MIN_VALID_ESCAPE_MOVES = 1;  // Must have at least N escapes
export const PIECE_DENSITY_START = 0.12;  // 12% square occupation at start
export const PIECE_DENSITY_MAX = 0.32;    // 32% at high speed

// ── Difficulty Scaling ───────────────────────────
export const DIFFICULTY_RANK_STEP = 50; // Every N ranks, increase difficulty

// ── Ad Unit IDs (test IDs — replace with real in production) ─────────────
export const AD_IDS = {
  BANNER_ANDROID: 'ca-app-pub-3940256099942544/6300978111',
  BANNER_IOS: 'ca-app-pub-3940256099942544/2934735716',
  INTERSTITIAL_ANDROID: 'ca-app-pub-3940256099942544/1033173712',
  INTERSTITIAL_IOS: 'ca-app-pub-3940256099942544/4411468910',
  REWARDED_ANDROID: 'ca-app-pub-3940256099942544/5224354917',
  REWARDED_IOS: 'ca-app-pub-3940256099942544/1712485313',
};

// ── Knight Skins ─────────────────────────────────
export const KNIGHT_SKINS: KnightSkin[] = [
  {
    id: 'classic',
    name: 'Classic White',
    cost: 0,
    unlocked: true,
    color: '#f0e6cc',
    emissive: '#ffd700',
    modelVariant: 'classic',
  },
  {
    id: 'dark',
    name: 'Shadow Knight',
    cost: 50,
    unlocked: false,
    color: '#222244',
    emissive: '#8800ff',
    modelVariant: 'dark',
  },
  {
    id: 'gold',
    name: 'Golden Rider',
    cost: 100,
    unlocked: false,
    color: '#ffd700',
    emissive: '#ffaa00',
    modelVariant: 'gold',
  },
  {
    id: 'cyber',
    name: 'Cyber Stallion',
    cost: 150,
    unlocked: false,
    color: '#00ffcc',
    emissive: '#00ccff',
    modelVariant: 'cyber',
  },
  {
    id: 'ghost',
    name: 'Phantom',
    cost: 200,
    unlocked: false,
    color: 'rgba(200,220,255,0.7)',
    emissive: '#aaccff',
    modelVariant: 'ghost',
  },
];

// ── Piece spawn weights by difficulty ────────────
export const PIECE_WEIGHTS = {
  easy:   { pawn: 70, rook: 15, bishop: 10, queen: 5,  king_guard: 0  },
  medium: { pawn: 50, rook: 20, bishop: 15, queen: 10, king_guard: 5  },
  hard:   { pawn: 30, rook: 25, bishop: 20, queen: 15, king_guard: 10 },
};
