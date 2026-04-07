// ─────────────────────────────────────────────────
//  Knight Runner — Board Renderer
//  High-performance board using React Native + Canvas
// ─────────────────────────────────────────────────
import React, { useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableWithoutFeedback,
  Dimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useGameStore, selectVisibleRows, selectKnightSkin } from '../../store/gameStore';
import { BoardPosition, BOARD_COLS } from '../../types';
import { SQUARE_SIZE, COLORS } from '../../constants';
import { KnightPiece } from '../knight/KnightPiece';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BOARD_X_OFFSET = (SCREEN_WIDTH - SQUARE_SIZE * BOARD_COLS) / 2;

// ─── Square Component ─────────────────────────────

interface SquareProps {
  file: number;
  rank: number;
  isLight: boolean;
  isDanger: boolean;
  isHighlight: boolean;
  isOccupied: boolean;
  isAttacked: boolean;
  onPress: (pos: BoardPosition) => void;
}

const BoardSquare = React.memo(function BoardSquare({
  file,
  rank,
  isLight,
  isDanger,
  isHighlight,
  isOccupied,
  isAttacked,
  onPress,
}: SquareProps) {
  const baseColor = isLight ? COLORS.boardLight : COLORS.boardDark;

  const handlePress = useCallback(() => {
    onPress({ file, rank });
  }, [file, rank, onPress]);

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <View
        style={[
          styles.square,
          { backgroundColor: baseColor },
          isHighlight && styles.squareHighlight,
          isAttacked && styles.squareAttacked,
          isOccupied && styles.squareOccupied,
          isDanger && styles.squareDanger,
        ]}
      />
    </TouchableWithoutFeedback>
  );
});

// ─── Enemy Piece Icon ─────────────────────────────

interface PieceIconProps {
  type: string;
  file: number;
  rankOffset: number; // visual offset from knight rank
}

const PIECE_SYMBOLS: Record<string, string> = {
  pawn: '♟',
  rook: '♜',
  bishop: '♝',
  queen: '♛',
  king_guard: '♚',
};

const PieceIcon = React.memo(function PieceIcon({ type, file, rankOffset }: PieceIconProps) {
  const symbol = PIECE_SYMBOLS[type] ?? '?';
  return (
    <View
      style={[
        styles.pieceIcon,
        {
          left: file * SQUARE_SIZE + BOARD_X_OFFSET,
          top: rankOffset * SQUARE_SIZE,
        },
      ]}
      pointerEvents="none"
    >
      <Animated.Text style={styles.pieceText}>{symbol}</Animated.Text>
    </View>
  );
});

// ─── Main Board ───────────────────────────────────

export function BoardRenderer() {
  const knightPos = useGameStore((s) => s.knightPos);
  const visibleRows = useGameStore(selectVisibleRows);
  const highlightSquares = useGameStore((s) => s.highlightSquares);
  const dangerSquares = useGameStore((s) => s.dangerSquares);
  const jumpTo = useGameStore((s) => s.jumpTo);
  const isJumping = useGameStore((s) => s.isJumping);
  const jumpTarget = useGameStore((s) => s.jumpTarget);
  const jumpProgress = useGameStore((s) => s.jumpProgress);
  const skin = useGameStore(selectKnightSkin);

  const highlightSet = useMemo(
    () => new Set(highlightSquares.map((p) => `${p.file},${p.rank}`)),
    [highlightSquares],
  );
  const dangerSet = useMemo(
    () => new Set(dangerSquares.map((p) => `${p.file},${p.rank}`)),
    [dangerSquares],
  );

  const handleSquarePress = useCallback(
    (pos: BoardPosition) => {
      jumpTo(pos);
    },
    [jumpTo],
  );

  if (visibleRows.length === 0) return null;

  const minRank = Math.min(...visibleRows.map((r) => r.rank));
  const maxRank = Math.max(...visibleRows.map((r) => r.rank));
  const totalRows = maxRank - minRank + 1;

  // Knight's visual Y position (from top of board view)
  const knightRowOffset = knightPos.rank - minRank;

  // Jump arc: interpolate position during animation
  const knightVisualFile = isJumping && jumpTarget
    ? knightPos.file + (jumpTarget.file - knightPos.file) * jumpProgress
    : knightPos.file;
  const knightVisualRankOffset = isJumping && jumpTarget
    ? knightRowOffset + (jumpTarget.rank - knightPos.rank) * jumpProgress
    : knightRowOffset;

  return (
    <View
      style={[
        styles.board,
        { height: totalRows * SQUARE_SIZE },
      ]}
    >
      {/* ── Squares ──────────────────────────────── */}
      {visibleRows.map((row) => {
        const rowOffset = row.rank - minRank;
        return (
          <View
            key={`row-${row.rank}`}
            style={[styles.row, { top: rowOffset * SQUARE_SIZE }]}
          >
            {Array.from({ length: BOARD_COLS }, (_, file) => {
              const key = `${file},${row.rank}`;
              const isLight = (file + row.rank) % 2 === 0;
              const sq = row.squares[file];
              return (
                <BoardSquare
                  key={key}
                  file={file}
                  rank={row.rank}
                  isLight={isLight}
                  isDanger={dangerSet.has(key)}
                  isHighlight={highlightSet.has(key)}
                  isOccupied={sq === 'occupied'}
                  isAttacked={sq === 'attacked'}
                  onPress={handleSquarePress}
                />
              );
            })}
          </View>
        );
      })}

      {/* ── Enemy Pieces ─────────────────────────── */}
      {visibleRows.flatMap((row) =>
        row.pieces.map((piece) => {
          const rankOffset = piece.position.rank - minRank;
          return (
            <PieceIcon
              key={piece.id}
              type={piece.type}
              file={piece.position.file}
              rankOffset={rankOffset}
            />
          );
        }),
      )}

      {/* ── Knight ───────────────────────────────── */}
      <KnightPiece
        visualFile={knightVisualFile}
        visualRankOffset={knightVisualRankOffset}
        isJumping={isJumping}
        jumpProgress={jumpProgress}
        skin={skin}
        squareSize={SQUARE_SIZE}
        boardXOffset={BOARD_X_OFFSET}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────

const styles = StyleSheet.create({
  board: {
    width: SQUARE_SIZE * BOARD_COLS,
    alignSelf: 'center',
    position: 'relative',
  },
  row: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    height: SQUARE_SIZE,
  },
  square: {
    width: SQUARE_SIZE,
    height: SQUARE_SIZE,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  squareHighlight: {
    backgroundColor: COLORS.boardHighlight,
    opacity: 0.8,
  },
  squareAttacked: {
    backgroundColor: COLORS.boardDanger,
    opacity: 0.5,
  },
  squareOccupied: {
    backgroundColor: '#8B0000',
    opacity: 0.9,
  },
  squareDanger: {
    borderColor: COLORS.danger,
    borderWidth: 1,
  },
  pieceIcon: {
    position: 'absolute',
    width: SQUARE_SIZE,
    height: SQUARE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pieceText: {
    fontSize: SQUARE_SIZE * 0.7,
    color: '#cc2200',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
