// ─────────────────────────────────────────────────
//  Knight Runner — Game Screen
//  The main gameplay view
// ─────────────────────────────────────────────────
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/gameStore';
import { useGameLoop } from '../hooks/useGameLoop';
import { BoardRenderer } from '../components/board/BoardRenderer';
import { HUD } from '../components/ui/HUD';
import { BannerAdBar } from '../components/ads/BannerAdBar';
import { COLORS, SQUARE_SIZE } from '../constants';
import { BOARD_COLS } from '../types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface GameScreenProps {
  onDeath: () => void;
  onPause: () => void;
}

export function GameScreen({ onDeath, onPause }: GameScreenProps) {
  const insets = useSafeAreaInsets();
  const status = useGameStore((s) => s.status);
  const prevStatus = useRef(status);

  // Run the game loop
  useGameLoop();

  // Notify parent when player dies
  useEffect(() => {
    if (prevStatus.current === 'playing' && status === 'dead') {
      onDeath();
    }
    prevStatus.current = status;
  }, [status, onDeath]);

  // Notify parent when paused
  useEffect(() => {
    if (status === 'paused') onPause();
  }, [status, onPause]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Background */}
      <LinearGradient
        colors={['#050510', '#0a0a1a', '#08080f']}
        style={StyleSheet.absoluteFill}
      />

      {/* Column guides (subtle) */}
      <ColumnGuides />

      {/* Main board */}
      <View style={styles.boardContainer}>
        <BoardRenderer />
      </View>

      {/* HUD overlay */}
      <HUD />

      {/* Bottom Banner Ad */}
      <BannerAdBar />
    </View>
  );
}

// ─── Column guide lines ───────────────────────────

function ColumnGuides() {
  const boardLeft = (SCREEN_WIDTH - SQUARE_SIZE * BOARD_COLS) / 2;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: BOARD_COLS + 1 }, (_, i) => (
        <View
          key={i}
          style={[
            styles.colGuide,
            { left: boardLeft + i * SQUARE_SIZE },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  boardContainer: {
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  colGuide: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 0.5,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
});
