// ─────────────────────────────────────────────────
//  Knight Runner — Solvability Engine Unit Tests
//  Run with: npx jest
// ─────────────────────────────────────────────────

import {
  checkSolvability,
  buildDangerMap,
  getKnightEscapes,
  generateSolvableRow,
  selfCritiqueCoordinateMap,
  initializeBoard,
  isValidKnightMove,
} from '../src/engine/SolvabilityEngine';
import {
  BoardPosition,
  BoardRow,
  KNIGHT_MOVE_DELTAS,
  BOARD_COLS,
} from '../src/types';

// ─── Helper ───────────────────────────────────────

function emptyRow(rank: number): BoardRow {
  return {
    rank,
    squares: Array(BOARD_COLS).fill('safe'),
    pieces: [],
  };
}

function rowWithPiece(rank: number, file: number, type = 'pawn' as any): BoardRow {
  return {
    rank,
    squares: Array(BOARD_COLS).fill('safe'),
    pieces: [
      {
        id: `test_${rank}_${file}`,
        type,
        position: { file, rank },
        attackedSquares: [],
      },
    ],
  };
}

// ─── Coordinate Map Validation ────────────────────

describe('Coordinate Map Self-Critique', () => {
  test('all 8 knight moves are legal L-shapes', () => {
    const result = selfCritiqueCoordinateMap();
    expect(result).toContain('✅');
  });

  test('KNIGHT_MOVE_DELTAS has exactly 8 entries', () => {
    expect(KNIGHT_MOVE_DELTAS.length).toBe(8);
  });

  test('each delta is an L-shape (1,2) or (2,1)', () => {
    for (const d of KNIGHT_MOVE_DELTAS) {
      const abs = [Math.abs(d.fileDelta), Math.abs(d.rankDelta)].sort();
      expect(abs).toEqual([1, 2]);
    }
  });

  test('no duplicate moves', () => {
    const seen = new Set<string>();
    for (const d of KNIGHT_MOVE_DELTAS) {
      const key = `${d.fileDelta},${d.rankDelta}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });
});

// ─── Knight Escapes ───────────────────────────────

describe('getKnightEscapes', () => {
  test('knight at center of empty board has 8 moves', () => {
    const pos: BoardPosition = { file: 3, rank: 5 };
    const escapes = getKnightEscapes(pos, new Set(), 0, 15);
    expect(escapes.length).toBe(8);
  });

  test('knight at corner (0,0) has only 2 moves', () => {
    const pos: BoardPosition = { file: 0, rank: 0 };
    const escapes = getKnightEscapes(pos, new Set(), 0, 15);
    // From (0,0): (1,2) and (2,1) only
    expect(escapes.length).toBe(2);
  });

  test('knight at edge (0,5) has 4 moves', () => {
    const pos: BoardPosition = { file: 0, rank: 5 };
    const escapes = getKnightEscapes(pos, new Set(), 0, 15);
    expect(escapes.length).toBe(4);
  });

  test('danger squares are excluded from escapes', () => {
    const pos: BoardPosition = { file: 3, rank: 5 };
    const dangerMap = new Set(['4,7', '2,7', '5,6', '1,6', '5,4', '1,4', '4,3', '2,3']);
    const escapes = getKnightEscapes(pos, dangerMap, 0, 15);
    expect(escapes.length).toBe(0);
  });
});

// ─── Danger Map ───────────────────────────────────

describe('buildDangerMap', () => {
  test('pawn attacks diagonally backward', () => {
    const rows = [rowWithPiece(5, 3, 'pawn')];
    const danger = buildDangerMap(rows);
    // Pawn at (3,5) attacks (2,4) and (4,4)
    expect(danger.has('2,4')).toBe(true);
    expect(danger.has('4,4')).toBe(true);
    expect(danger.has('3,4')).toBe(false); // forward of pawn, not attacked
    expect(danger.has('3,5')).toBe(true);  // occupied
  });

  test('rook attacks in a cross', () => {
    const rows = [rowWithPiece(5, 4, 'rook')];
    const danger = buildDangerMap(rows);
    // Should attack entire row 5 and entire file 4
    expect(danger.has('0,5')).toBe(true);
    expect(danger.has('7,5')).toBe(true);
    expect(danger.has('4,0')).toBe(true);
    expect(danger.has('4,9')).toBe(true);
  });

  test('king_guard attacks only adjacent squares', () => {
    const rows = [rowWithPiece(5, 4, 'king_guard')];
    const danger = buildDangerMap(rows);
    // Adjacent only
    expect(danger.has('3,4')).toBe(true);
    expect(danger.has('5,4')).toBe(true);
    expect(danger.has('4,6')).toBe(true);
    // 2+ steps away: NOT attacked
    expect(danger.has('2,3')).toBe(false);
  });
});

// ─── Solvability Check ────────────────────────────

describe('checkSolvability', () => {
  test('completely empty board is always solvable', () => {
    const knight: BoardPosition = { file: 4, rank: 2 };
    const rows = Array.from({ length: 12 }, (_, i) => emptyRow(i));
    const result = checkSolvability(knight, rows, 10);
    expect(result.solvable).toBe(true);
    expect(result.validMoves.length).toBeGreaterThan(0);
    expect(result.followUpMoves.length).toBeGreaterThan(0);
  });

  test('knight completely surrounded (all 8 moves blocked) is not solvable', () => {
    const knight: BoardPosition = { file: 3, rank: 5 };
    // Block all 8 moves with pawns
    const blockedPositions: BoardPosition[] = [
      { file: 4, rank: 7 }, { file: 2, rank: 7 },
      { file: 5, rank: 6 }, { file: 1, rank: 6 },
      { file: 5, rank: 4 }, { file: 1, rank: 4 },
      { file: 4, rank: 3 }, { file: 2, rank: 3 },
    ];
    const rows: BoardRow[] = Array.from({ length: 12 }, (_, i) => emptyRow(i));
    for (const pos of blockedPositions) {
      const row = rows.find((r) => r.rank === pos.rank)!;
      row.pieces.push({
        id: `block_${pos.file}_${pos.rank}`,
        type: 'queen',
        position: pos,
        attackedSquares: [],
      });
    }
    const result = checkSolvability(knight, rows, 10);
    expect(result.solvable).toBe(false);
    expect(result.validMoves.length).toBe(0);
  });

  test('solvability returns buffer moves pointing forward', () => {
    const knight: BoardPosition = { file: 4, rank: 2 };
    const rows = Array.from({ length: 10 }, (_, i) => emptyRow(i));
    const result = checkSolvability(knight, rows, 8);
    const forwardBuffers = result.bufferMoves.filter((sq) => sq.rank >= 8);
    expect(forwardBuffers.length).toBeGreaterThan(0);
  });
});

// ─── Row Generator ────────────────────────────────

describe('generateSolvableRow', () => {
  test('generated rows never block all paths', () => {
    const knight: BoardPosition = { file: 4, rank: 5 };
    const context = Array.from({ length: 8 }, (_, i) => emptyRow(i));

    for (let trial = 0; trial < 20; trial++) {
      const newRow = generateSolvableRow(10, knight, context);
      const testRows = [...context, newRow];
      const result = checkSolvability(knight, testRows, 13);
      expect(result.solvable).toBe(true);
    }
  });

  test('generated row has correct rank', () => {
    const knight: BoardPosition = { file: 4, rank: 2 };
    const context = Array.from({ length: 5 }, (_, i) => emptyRow(i));
    const row = generateSolvableRow(7, knight, context);
    expect(row.rank).toBe(7);
  });

  test('no piece placed on knight position', () => {
    const knight: BoardPosition = { file: 4, rank: 5 };
    const context = Array.from({ length: 6 }, (_, i) => emptyRow(i));
    for (let i = 0; i < 10; i++) {
      const row = generateSolvableRow(5, knight, context);
      const onKnight = row.pieces.some(
        (p) => p.position.file === knight.file && p.position.rank === knight.rank,
      );
      expect(onKnight).toBe(false);
    }
  });
});

// ─── Board Initialization ─────────────────────────

describe('initializeBoard', () => {
  test('initializes with correct number of rows', () => {
    const knight: BoardPosition = { file: 4, rank: 2 };
    const rows = initializeBoard(knight, 18);
    expect(rows.length).toBe(18);
  });

  test('first 3+ rows are safe zones', () => {
    const knight: BoardPosition = { file: 4, rank: 2 };
    const rows = initializeBoard(knight, 18);
    const safeRows = rows.filter((r) => r.rank <= knight.rank + 3);
    for (const row of safeRows) {
      expect(row.pieces.length).toBe(0);
    }
  });
});

// ─── Valid Move Validation ────────────────────────

describe('isValidKnightMove', () => {
  test('valid L-move on safe square returns true', () => {
    const from: BoardPosition = { file: 3, rank: 3 };
    const to: BoardPosition = { file: 5, rank: 4 };
    expect(isValidKnightMove(from, to, new Set())).toBe(true);
  });

  test('non-L-move returns false', () => {
    const from: BoardPosition = { file: 3, rank: 3 };
    const to: BoardPosition = { file: 4, rank: 4 }; // diagonal 1-step, not L
    expect(isValidKnightMove(from, to, new Set())).toBe(false);
  });

  test('valid L-move to danger square returns false', () => {
    const from: BoardPosition = { file: 3, rank: 3 };
    const to: BoardPosition = { file: 5, rank: 4 };
    const dangerMap = new Set(['5,4']);
    expect(isValidKnightMove(from, to, dangerMap)).toBe(false);
  });

  test('all 8 knight moves from center are valid on empty board', () => {
    const from: BoardPosition = { file: 4, rank: 4 };
    let validCount = 0;
    for (const d of KNIGHT_MOVE_DELTAS) {
      const to = { file: from.file + d.fileDelta, rank: from.rank + d.rankDelta };
      if (to.file >= 0 && to.file < 8) {
        if (isValidKnightMove(from, to, new Set())) validCount++;
      }
    }
    expect(validCount).toBe(8);
  });
});
