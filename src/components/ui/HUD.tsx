// ─────────────────────────────────────────────────
//  Knight Runner — HUD (Heads-Up Display)
//  Score, currency, mode indicator, pause button
// ─────────────────────────────────────────────────
import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../../store/gameStore';
import { COLORS } from '../../constants';

export function HUD() {
  const insets = useSafeAreaInsets();
  const score = useGameStore((s) => s.score);
  const highScore = useGameStore((s) => s.highScore);
  const economy = useGameStore((s) => s.economy);
  const mode = useGameStore((s) => s.mode);
  const scrollSpeed = useGameStore((s) => s.scrollSpeed);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const setMode = useGameStore((s) => s.setMode);
  const status = useGameStore((s) => s.status);

  const toggleMode = useCallback(() => {
    setMode(mode === 'squire' ? 'grandmaster' : 'squire');
  }, [mode, setMode]);

  if (status !== 'playing' && status !== 'paused') return null;

  return (
    <View style={[styles.hud, { paddingTop: insets.top + 8 }]}>
      {/* ── Top Row ──────────────────────────────── */}
      <View style={styles.topRow}>
        {/* Score */}
        <View style={styles.scoreBlock}>
          <Text style={styles.scoreLabel}>SCORE</Text>
          <Text style={styles.scoreValue}>{score.toLocaleString()}</Text>
        </View>

        {/* Mode Toggle */}
        <TouchableOpacity
          onPress={toggleMode}
          style={[
            styles.modeTag,
            mode === 'grandmaster' && styles.modeTagGM,
          ]}
          accessibilityLabel={`Switch to ${mode === 'squire' ? 'Grandmaster' : 'Squire'} mode`}
        >
          <Text style={styles.modeText}>
            {mode === 'squire' ? '🛡 SQUIRE' : '👑 GM'}
          </Text>
        </TouchableOpacity>

        {/* Pause */}
        <TouchableOpacity onPress={pauseGame} style={styles.pauseBtn}>
          <Text style={styles.pauseIcon}>⏸</Text>
        </TouchableOpacity>
      </View>

      {/* ── Economy Bar ──────────────────────────── */}
      <View style={styles.economyRow}>
        <View style={styles.currencyChip}>
          <Text style={styles.currencyIcon}>👑</Text>
          <Text style={[styles.currencyValue, { color: COLORS.nakamula }]}>
            {economy.nakamula}
          </Text>
          <Text style={styles.currencyName}>NAK</Text>
        </View>

        <View style={styles.currencyChip}>
          <Text style={styles.currencyIcon}>🏰</Text>
          <Text style={[styles.currencyValue, { color: COLORS.rookBucks }]}>
            {economy.rookBucks}
          </Text>
          <Text style={styles.currencyName}>ROOKS</Text>
        </View>

        <View style={styles.speedChip}>
          <Text style={styles.speedLabel}>
            ⚡ {scrollSpeed.toFixed(1)}x
          </Text>
        </View>
      </View>

      {/* ── High Score ───────────────────────────── */}
      {highScore > 0 && (
        <View style={styles.highScoreRow}>
          <Text style={styles.highScoreText}>BEST: {highScore.toLocaleString()}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hud: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    paddingHorizontal: 12,
    pointerEvents: 'box-none',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  scoreBlock: {
    alignItems: 'flex-start',
  },
  scoreLabel: {
    fontSize: 10,
    color: COLORS.uiDim,
    fontWeight: '700',
    letterSpacing: 2,
  },
  scoreValue: {
    fontSize: 28,
    color: COLORS.uiPrimary,
    fontWeight: '900',
    lineHeight: 32,
  },
  modeTag: {
    backgroundColor: 'rgba(68,255,153,0.18)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.safe,
  },
  modeTagGM: {
    backgroundColor: 'rgba(255,215,0,0.18)',
    borderColor: COLORS.nakamula,
  },
  modeText: {
    fontSize: 11,
    color: COLORS.uiText,
    fontWeight: '700',
    letterSpacing: 1,
  },
  pauseBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18,
  },
  pauseIcon: {
    fontSize: 18,
    color: COLORS.uiText,
  },
  economyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currencyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 3,
  },
  currencyIcon: {
    fontSize: 12,
  },
  currencyValue: {
    fontSize: 13,
    fontWeight: '800',
  },
  currencyName: {
    fontSize: 9,
    color: COLORS.uiDim,
    fontWeight: '600',
    letterSpacing: 1,
  },
  speedChip: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  speedLabel: {
    fontSize: 11,
    color: COLORS.uiDim,
    fontWeight: '600',
  },
  highScoreRow: {
    marginTop: 2,
  },
  highScoreText: {
    fontSize: 10,
    color: COLORS.uiDim,
    letterSpacing: 1.5,
  },
});
