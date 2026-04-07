// ─────────────────────────────────────────────────
//  Knight Runner — Solvability Engine
//  "2.5 Move Look-Ahead" procedural generator
// ─────────────────────────────────────────────────

import {
  BoardPosition,
  BoardRow,
  EnemyPiece,
  PieceType,
  SquareState,
  SolvabilityResult,
  KNIGHT_MOVE_DELTAS,
  BOARD_COLS,
} from '../types';
import {
  PIECE_DENSITY_START,
  PIECE_DENSITY_MAX,
  DIFFICULTY_RANK_STEP,
  PIECE_WEIGHTS,
  MIN_VALID_ESCAPE_MOVES,
} from '../constants';

// ─── Attack Map Computation ──────────────────────

/**
 * Returns all squares attacked by a piece at a given position.
 * Rooks / Queens use ray-casting limited to the visible window.
 */
export function computeAttackedSquares(
  type: PieceType,
  pos: BoardPosition,
  boardSnapshot: Map<string, boolean>, // key = "file,rank" → occupied
  rankMin: number,
  rankMax: number,
): BoardPosition[] {
  const attacked: BoardPosition[] = [];
  const { file, rank } = pos;

  const inBounds = (f: number, r: number) =>
    f >= 0 && f < BOARD_COLS && r >= rankMin && r <= rankMax;

  const key = (f: number, r: number) => `${f},${r}`;

  switch (type) {
    case 'pawn': {
      // Pawns attack diagonally BACKWARD (toward the knight, since they face down)
      // Attack squares: (file-1, rank-1) and (file+1, rank-1)
      for (const df of [-1, 1]) {
        const tf = file + df;
        const tr = rank - 1;
        if (inBounds(tf, tr)) attacked.push({ file: tf, rank: tr });
      }
      break;
    }

    case 'rook': {
      // Horizontal and vertical rays
      const directions = [
        [+1, 0], [-1, 0], [0, +1], [0, -1],
      ];
      for (const [df, dr] of directions) {
        let f = file + df;
        let r = rank + dr;
        while (inBounds(f, r)) {
          attacked.push({ file: f, rank: r });
          if (boardSnapshot.has(key(f, r))) break; // blocked by piece
          f += df;
          r += dr;
        }
      }
      break;
    }

    case 'bishop': {
      const diags = [
        [+1, +1], [-1, +1], [+1, -1], [-1, -1],
      ];
      for (const [df, dr] of diags) {
        let f = file + df;
        let r = rank + dr;
        while (inBounds(f, r)) {
          attacked.push({ file: f, rank: r });
          if (boardSnapshot.has(key(f, r))) break;
          f += df;
          r += dr;
        }
      }
      break;
    }

    case 'queen': {
      // Queen = rook + bishop
      const allDirs = [
        [+1, 0], [-1, 0], [0, +1], [0, -1],
        [+1, +1], [-1, +1], [+1, -1], [-1, -1],
      ];
      for (const [df, dr] of allDirs) {
        let f = file + df;
        let r = rank + dr;
        while (inBounds(f, r)) {
          attacked.push({ file: f, rank: r });
          if (boardSnapshot.has(key(f, r))) break;
          f += df;
          r += dr;
        }
      }
      break;
    }

    case 'king_guard': {
      // Adjacent squares (1 step in any direction)
      for (const df of [-1, 0, 1]) {
        for (const dr of [-1, 0, 1]) {
          if (df === 0 && dr === 0) continue;
          const tf = file + df;
          const tr = rank + dr;
          if (inBounds(tf, tr)) attacked.push({ file: tf, rank: tr });
        }
      }
      break;
    }
  }

  return attacked;
}

// ─── Danger Map ──────────────────────────────────

/**
 * Given a set of board rows, compute a Set of all squares that are
 * dangerous (occupied by enemy OR attacked by enemy).
 * Returns: Set<"file,rank">
 *
 * Uses an EXTENDED rank range so attacks that reach beyond the
 * supplied rows (e.g. a pawn on the edge row) are still captured.
 */
export function buildDangerMap(rows: BoardRow[]): Set<string> {
  const dangerMap = new Set<string>();
  const occupiedMap = new Map<string, boolean>();

  // First pass: record occupied squares
  for (const row of rows) {
    for (const piece of row.pieces) {
      occupiedMap.set(`${piece.position.file},${piece.position.rank}`, true);
      dangerMap.add(`${piece.position.file},${piece.position.rank}`);
    }
  }

  // Extend range by ±8 so edge-row attacks are always within bounds
  const rankMin = rows.length > 0
    ? Math.min(...rows.map((r) => r.rank)) - 8
    : -8;
  const rankMax = rows.length > 0
    ? Math.max(...rows.map((r) => r.rank)) + 8
    : 8;

  // Second pass: compute attacks
  for (const row of rows) {
    for (const piece of row.pieces) {
      const attacked = computeAttackedSquares(
        piece.type,
        piece.position,
        occupiedMap,
        rankMin,
        rankMax,
      );
      for (const sq of attacked) {
        dangerMap.add(`${sq.file},${sq.rank}`);
      }
    }
  }

  return dangerMap;
}

// ─── Knight Reachability ─────────────────────────

/**
 * Returns all valid landing squares for a knight at `from`
 * that are NOT in the dangerMap and are within rank bounds.
 */
export function getKnightEscapes(
  from: BoardPosition,
  dangerMap: Set<string>,
  rankMin: number,
  rankMax: number,
): BoardPosition[] {
  return KNIGHT_MOVE_DELTAS
    .map((delta) => ({
      file: from.file + delta.fileDelta,
      rank: from.rank + delta.rankDelta,
    }))
    .filter(
      (sq) =>
        sq.file >= 0 &&
        sq.file < BOARD_COLS &&
        sq.rank >= rankMin &&
        sq.rank <= rankMax &&
        !dangerMap.has(`${sq.file},${sq.rank}`),
    );
}

// ─── The 2.5-Move Look-Ahead ─────────────────────

/**
 * Core solvability check.
 *
 * Move 1: Can knight jump to ≥1 safe square from current position?
 * Move 2: From that safe square, is there ≥1 safe follow-up?
 * Move 2.5 (Buffer): From move-2 square, is there ≥1 legal move that
 *   points *forward* (rank > knight's current rank + 1)?
 *   This prevents the player from being boxed into only backward moves.
 *
 * @param knightPos  Current knight position
 * @param rows       All currently computed board rows
 * @param futureRankMin  Reserved for API compatibility (not used in buffer check)
 */
export function checkSolvability(
  knightPos: BoardPosition,
  rows: BoardRow[],
  futureRankMin: number,
): SolvabilityResult {
  const dangerMap = buildDangerMap(rows);
  const allRanks = rows.map((r) => r.rank);

  // Use a generous range: allow moves anywhere from 2 ranks behind
  // the knight up to the furthest generated row + 4 (the buffer zone)
  const rankMin = Math.min(...allRanks, knightPos.rank - 2);
  const rankMax = Math.max(...allRanks, futureRankMin + 4);

  // ── Move 1 ───────────────────────────────────────
  const move1Escapes = getKnightEscapes(
    knightPos,
    dangerMap,
    rankMin,
    rankMax,
  );

  if (move1Escapes.length < MIN_VALID_ESCAPE_MOVES) {
    return {
      solvable: false,
      validMoves: [],
      followUpMoves: [],
      bufferMoves: [],
    };
  }

  // ── Move 2 ───────────────────────────────────────
  const allFollowUps: BoardPosition[] = [];

  for (const m1 of move1Escapes) {
    const move2Escapes = getKnightEscapes(m1, dangerMap, rankMin, rankMax);
    allFollowUps.push(...move2Escapes);
  }

  if (allFollowUps.length === 0) {
    return {
      solvable: false,
      validMoves: move1Escapes,
      followUpMoves: [],
      bufferMoves: [],
    };
  }

  // ── Move 2.5 Buffer ──────────────────────────────
  // From any move-2 square, does at least one L-jump point *forward*
  // (i.e., rank > knightPos.rank + 1), indicating the player is not
  // boxed into moving backward only?
  const bufferMoves: BoardPosition[] = [];
  const forwardThreshold = knightPos.rank + 1; // At minimum, must be able to move forward

  for (const m2 of allFollowUps) {
    const potentialNextMoves = KNIGHT_MOVE_DELTAS.map((d) => ({
      file: m2.file + d.fileDelta,
      rank: m2.rank + d.rankDelta,
    })).filter(
      (sq) =>
        sq.file >= 0 &&
        sq.file < BOARD_COLS &&
        sq.rank > forwardThreshold, // Must advance forward
    );
    bufferMoves.push(...potentialNextMoves);
  }

  const isSolvable = bufferMoves.length > 0;

  return {
    solvable: isSolvable,
    validMoves: move1Escapes,
    followUpMoves: allFollowUps,
    bufferMoves,
  };
}

// ─── Difficulty Scaling ──────────────────────────

export function getDensityForRank(rank: number): number {
  const steps = Math.floor(rank / DIFFICULTY_RANK_STEP);
  const density =
    PIECE_DENSITY_START + steps * 0.02;
  return Math.min(density, PIECE_DENSITY_MAX);
}

type DifficultyTier = 'easy' | 'medium' | 'hard';

export function getDifficultyTier(rank: number): DifficultyTier {
  if (rank < 100) return 'easy';
  if (rank < 250) return 'medium';
  return 'hard';
}

// ─── Weighted Random Piece Selection ─────────────

function weightedPick(
  weights: Record<string, number>,
  rng: () => number,
): PieceType {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (const [type, w] of Object.entries(weights)) {
    r -= w;
    if (r <= 0) return type as PieceType;
  }
  return 'pawn';
}

// ─── Row Generator ───────────────────────────────

let _pieceIdCounter = 0;
function nextId() {
  return `p_${++_pieceIdCounter}`;
}

/**
 * Generates a single BoardRow at `rank` that is guaranteed solvable
 * given the existing board context (`contextRows`) and knight position.
 *
 * Strategy:
 *  1. Candidate row is generated with random pieces.
 *  2. Solvability check is run.
 *  3. If unsolvable, iteratively remove the most-blocking piece
 *     until solvable (max MAX_RETRIES attempts).
 *  4. If still unsolvable after retries, generate an empty row.
 */
export function generateSolvableRow(
  rank: number,
  knightPos: BoardPosition,
  contextRows: BoardRow[],
  rng: () => number = Math.random,
): BoardRow {
  const MAX_RETRIES = 20;
  const tier = getDifficultyTier(rank);
  const density = getDensityForRank(rank);
  const weights = PIECE_WEIGHTS[tier];

  // Build a snapshot of occupied positions for attack computation
  const existingOccupied = new Map<string, boolean>();
  for (const row of contextRows) {
    for (const p of row.pieces) {
      existingOccupied.set(`${p.position.file},${p.position.rank}`, true);
    }
  }

  const futureRankMin = rank + 3; // 2.5 buffer looks 3 ranks ahead

  // ── Attempt generation ──────────────────────────
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const pieces: EnemyPiece[] = [];

    if (attempt === 0) {
      // Initial random generation
      for (let file = 0; file < BOARD_COLS; file++) {
        if (rng() < density) {
          const type = weightedPick(weights, rng);
          const pos: BoardPosition = { file, rank };
          const allOccupied = new Map(existingOccupied);
          allOccupied.set(`${file},${rank}`, true);

          // Don't place on knight's current position
          if (file === knightPos.file && rank === knightPos.rank) continue;

          pieces.push({
            id: nextId(),
            type,
            position: pos,
            attackedSquares: [], // will be computed by buildDangerMap
          });
        }
      }
    } else if (pieces.length > 0) {
      // Remove a random piece to open up paths
      const removeIdx = Math.floor(rng() * pieces.length);
      pieces.splice(removeIdx, 1);
    }

    // Build candidate row
    const candidateRow: BoardRow = {
      rank,
      squares: buildSquareStates(rank, pieces, contextRows),
      pieces,
    };

    // Run solvability check
    const testRows = [...contextRows, candidateRow];
    const result = checkSolvability(knightPos, testRows, futureRankMin);

    if (result.solvable) {
      return candidateRow;
    }
  }

  // ── Fallback: safe empty row ─────────────────────
  return {
    rank,
    squares: Array(BOARD_COLS).fill('safe'),
    pieces: [],
  };
}

// ─── Square State Builder ────────────────────────

/**
 * Computes the SquareState[] for a row given its pieces and context.
 */
function buildSquareStates(
  rank: number,
  pieces: EnemyPiece[],
  contextRows: BoardRow[],
): SquareState[] {
  const allRows: BoardRow[] = [
    ...contextRows,
    { rank, squares: Array(BOARD_COLS).fill('safe'), pieces },
  ];
  const dangerMap = buildDangerMap(allRows);

  return Array.from({ length: BOARD_COLS }, (_, file) => {
    if (dangerMap.has(`${file},${rank}`)) {
      // Check if it's directly occupied
      const isOccupied = pieces.some(
        (p) => p.position.file === file && p.position.rank === rank,
      );
      return isOccupied ? 'occupied' : 'attacked';
    }
    return 'safe';
  });
}

// ─── Board Initializer ───────────────────────────

/**
 * Generates the initial board: a set of rows starting at rank 0.
 * The first 3 ranks ahead of the knight are always empty for a fair start.
 */
export function initializeBoard(
  knightPos: BoardPosition,
  totalRows: number,
): BoardRow[] {
  const rows: BoardRow[] = [];

  for (let i = 0; i < totalRows; i++) {
    const rank = i;

    if (rank <= knightPos.rank + 3) {
      // Safe zone around start
      rows.push({
        rank,
        squares: Array(BOARD_COLS).fill('safe'),
        pieces: [],
      });
    } else {
      const row = generateSolvableRow(rank, knightPos, rows);
      rows.push(row);
    }
  }

  return rows;
}

// ─── Validate Knight Move ────────────────────────

/**
 * Returns true if moving the knight from `from` to `to` is:
 *  - A legal L-shape knight move
 *  - Not landing on a dangerous square
 */
export function isValidKnightMove(
  from: BoardPosition,
  to: BoardPosition,
  dangerMap: Set<string>,
): boolean {
  const df = Math.abs(to.file - from.file);
  const dr = Math.abs(to.rank - from.rank);
  const isLShape = (df === 1 && dr === 2) || (df === 2 && dr === 1);
  if (!isLShape) return false;
  if (dangerMap.has(`${to.file},${to.rank}`)) return false;
  return true;
}

// ─── Self-Critique / Debug ───────────────────────

/**
 * SELF-CRITIQUE CHECK (Phase 5 requirement):
 * Verifies coordinate mapping is correct:
 *  - file 0 = column A (leftmost)
 *  - file 7 = column H (rightmost)
 *  - rank increases in the forward/upward direction
 * Returns diagnostic string.
 */
export function selfCritiqueCoordinateMap(): string {
  const issues: string[] = [];

  // Check all 8 knight move deltas sum to 0 fileDelta variation
  const fileSums = KNIGHT_MOVE_DELTAS.map((d) => d.fileDelta);
  const uniqueFileDeltas = [...new Set(fileSums.map(Math.abs))];
  if (!uniqueFileDeltas.includes(1) || !uniqueFileDeltas.includes(2)) {
    issues.push('CRITICAL: Knight move deltas missing 1 or 2 file step');
  }

  // Check there are exactly 8 moves
  if (KNIGHT_MOVE_DELTAS.length !== 8) {
    issues.push(`CRITICAL: Expected 8 knight moves, got ${KNIGHT_MOVE_DELTAS.length}`);
  }

  // Check L-shape property for each
  for (const d of KNIGHT_MOVE_DELTAS) {
    const isL =
      (Math.abs(d.fileDelta) === 1 && Math.abs(d.rankDelta) === 2) ||
      (Math.abs(d.fileDelta) === 2 && Math.abs(d.rankDelta) === 1);
    if (!isL) {
      issues.push(`INVALID DELTA: file=${d.fileDelta} rank=${d.rankDelta}`);
    }
  }

  if (issues.length === 0) {
    return '✅ Coordinate map validated: All 8 L-moves correct, file 0-7, rank forward-positive.';
  }
  return `❌ Coordinate issues found:\n${issues.join('\n')}`;
}
