// ─────────────────────────────────────────────────
//  Knight Runner — Knight Piece Component
//  Renders the Knight with jump arc animation & skin
// ─────────────────────────────────────────────────
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { KnightSkin } from '../../types';

interface KnightPieceProps {
  visualFile: number;
  visualRankOffset: number;
  isJumping: boolean;
  jumpProgress: number;
  skin: KnightSkin;
  squareSize: number;
  boardXOffset: number;
}

export function KnightPiece({
  visualFile,
  visualRankOffset,
  isJumping,
  jumpProgress,
  skin,
  squareSize,
  boardXOffset,
}: KnightPieceProps) {
  // Arc: rises to 1.5 squares height at midpoint, falls back
  const arcHeight = isJumping
    ? -Math.sin(jumpProgress * Math.PI) * squareSize * 1.6
    : 0;

  const scale = isJumping
    ? 1 + Math.sin(jumpProgress * Math.PI) * 0.15
    : 1;

  const rotation = isJumping
    ? `${Math.sin(jumpProgress * Math.PI) * 12}deg`
    : '0deg';

  const x = visualFile * squareSize + boardXOffset;
  const y = visualRankOffset * squareSize + arcHeight;

  return (
    <View
      style={[
        styles.knightContainer,
        { left: x, top: y },
      ]}
      pointerEvents="none"
    >
      <View
        style={[
          styles.knightOuter,
          {
            backgroundColor: skin.color,
            shadowColor: skin.emissive,
            transform: [{ scale }, { rotate: rotation }],
          },
        ]}
      >
        <Text style={styles.knightSymbol}>♞</Text>
        {/* Glow ring */}
        <View
          style={[
            styles.glowRing,
            { borderColor: skin.emissive },
          ]}
        />
        {/* Skin variant label for Ghost mode */}
        {skin.modelVariant === 'ghost' && (
          <View style={styles.ghostOverlay} />
        )}
      </View>
    </View>
  );
}

const SQ = 44;

const styles = StyleSheet.create({
  knightContainer: {
    position: 'absolute',
    width: SQ,
    height: SQ,
    zIndex: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  knightOuter: {
    width: SQ - 4,
    height: SQ - 4,
    borderRadius: (SQ - 4) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 8,
  },
  knightSymbol: {
    fontSize: SQ * 0.68,
    color: '#fff',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    lineHeight: SQ * 0.85,
  },
  glowRing: {
    position: 'absolute',
    width: SQ,
    height: SQ,
    borderRadius: SQ / 2,
    borderWidth: 2,
    opacity: 0.6,
  },
  ghostOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(200,230,255,0.18)',
    borderRadius: (SQ - 4) / 2,
  },
});
