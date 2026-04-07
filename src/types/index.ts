// ─────────────────────────────────────────────────
//  Knight Runner — Core Type Definitions
// ─────────────────────────────────────────────────

/** A position on the 8-column infinite board.
 *  file: 0–7 (columns A–H)
 *  rank: integer, increases forward (positive = further ahead)
 */
export interface BoardPosition {
  file: number; // 0-7 (column)
  rank: number; // row index, increases as board scrolls
}

/** A single board square's state */
export type SquareState =
  | 'safe'      // Knight can land here
  | 'occupied'  // An enemy piece is here (capture = death)
  | 'attacked'  // Under attack by an enemy piece (landing = death)
  | 'knight'    // Current knight position
  | 'highlight' // Valid jump destination (Squire Mode)
  | 'danger';   // Attack overlay (Squire Mode)

/** Every enemy piece type that can appear on the board */
export type PieceType = 'pawn' | 'rook' | 'bishop' | 'queen' | 'king_guard';

export interface EnemyPiece {
  id: string;
  type: PieceType;
  position: BoardPosition;
  attackedSquares: BoardPosition[]; // Pre-computed attack squares
}

/** A single row of the board */
export interface BoardRow {
  rank: number;
  squares: SquareState[]; // length 8
  pieces: EnemyPiece[];
}

/** Game difficulty / visual mode */
export type GameMode = 'squire' | 'grandmaster';

/** Skin for the knight piece */
export interface KnightSkin {
  id: string;
  name: string;
  cost: number; // Nakamula cost (0 = default, free)
  unlocked: boolean;
  color: string;     // hex color for the 2D/3D model
  emissive: string;  // glow color
  modelVariant: 'classic' | 'dark' | 'gold' | 'cyber' | 'ghost';
}

/** Player economy */
export interface Economy {
  nakamula: number;    // Premium currency
  rookBucks: number;   // Soft currency
}

/** Game status */
export type GameStatus = 'idle' | 'playing' | 'dead' | 'reviving' | 'paused';

/** Direction vector for a knight move */
export interface KnightMove {
  fileDelta: number;
  rankDelta: number;
}

/** Result from the Solvability Engine look-ahead */
export interface SolvabilityResult {
  solvable: boolean;
  validMoves: BoardPosition[];     // Move-1 safe squares
  followUpMoves: BoardPosition[];  // Move-2 safe squares
  bufferMoves: BoardPosition[];    // Move-2.5 buffer squares
}

/** Ad state */
export interface AdState {
  bannerVisible: boolean;
  interstitialReady: boolean;
  rewardedReady: boolean;
  secondLifeAvailable: boolean;
}

/** Leaderboard entry */
export interface LeaderboardEntry {
  playerId: string;
  displayName: string;
  score: number;
  rankReached: number;
  date: string;
}

/** All legal knight move deltas (L-shapes) */
export const KNIGHT_MOVE_DELTAS: KnightMove[] = [
  { fileDelta: -2, rankDelta: +1 },
  { fileDelta: -1, rankDelta: +2 },
  { fileDelta: +1, rankDelta: +2 },
  { fileDelta: +2, rankDelta: +1 },
  { fileDelta: -2, rankDelta: -1 },
  { fileDelta: -1, rankDelta: -2 },
  { fileDelta: +1, rankDelta: -2 },
  { fileDelta: +2, rankDelta: -1 },
];

/** User preferences (sound, haptics) */
export interface UserPreferences {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

/** Board constants */
export const BOARD_COLS = 8;
export const VISIBLE_ROWS = 12; // Rows visible at once
export const LOOKAHEAD_ROWS = 6; // Extra rows generated ahead
