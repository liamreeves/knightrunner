// ─────────────────────────────────────────────────
//  Knight Runner — Main Menu Screen
// ─────────────────────────────────────────────────
import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/gameStore';
import { COLORS } from '../constants';

const { width, height } = Dimensions.get('window');

interface MainMenuProps {
  onPlay: () => void;
  onShop: () => void;
  onSettings: () => void;
  onLeaderboard: () => void;
}

export function MainMenuScreen({ onPlay, onShop, onSettings, onLeaderboard }: MainMenuProps) {
  const insets = useSafeAreaInsets();
  const highScore = useGameStore((s) => s.highScore);
  const economy = useGameStore((s) => s.economy);
  const mode = useGameStore((s) => s.mode);
  const setMode = useGameStore((s) => s.setMode);

  const toggleMode = useCallback(() => {
    setMode(mode === 'squire' ? 'grandmaster' : 'squire');
  }, [mode, setMode]);

  return (
    <LinearGradient
      colors={['#0a0a1a', '#0d1a2e', '#100a20']}
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* ── Title ──────────────────────────────────── */}
      <View style={styles.titleSection}>
        <Text style={styles.titleIcon}>♞</Text>
        <Text style={styles.title}>KNIGHT</Text>
        <Text style={styles.subtitle}>RUNNER</Text>
        <Text style={styles.tagline}>Survive. Jump. Conquer.</Text>
      </View>

      {/* ── High Score ─────────────────────────────── */}
      {highScore > 0 && (
        <View style={styles.highScoreBlock}>
          <Text style={styles.highScoreLabel}>PERSONAL BEST</Text>
          <Text style={styles.highScoreValue}>{highScore.toLocaleString()}</Text>
        </View>
      )}

      {/* ── Currency Display ───────────────────────── */}
      <View style={styles.currencyRow}>
        <View style={styles.currencyPill}>
          <Text style={styles.currencySymbol}>👑</Text>
          <Text style={[styles.currencyAmount, { color: COLORS.nakamula }]}>
            {economy.nakamula} NAK
          </Text>
        </View>
        <View style={styles.currencyPill}>
          <Text style={styles.currencySymbol}>🏰</Text>
          <Text style={[styles.currencyAmount, { color: COLORS.rookBucks }]}>
            {economy.rookBucks} RB
          </Text>
        </View>
      </View>

      {/* ── Mode Selector ──────────────────────────── */}
      <View style={styles.modeSelector}>
        <Text style={styles.modeSelectorLabel}>GAME MODE</Text>
        <View style={styles.modeButtons}>
          <TouchableOpacity
            style={[
              styles.modeBtn,
              mode === 'squire' && styles.modeBtnActive,
            ]}
            onPress={() => setMode('squire')}
          >
            <Text style={styles.modeBtnIcon}>🛡</Text>
            <Text style={styles.modeBtnTitle}>SQUIRE</Text>
            <Text style={styles.modeBtnDesc}>Attack hints shown</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeBtn,
              mode === 'grandmaster' && styles.modeBtnActiveGM,
            ]}
            onPress={() => setMode('grandmaster')}
          >
            <Text style={styles.modeBtnIcon}>👑</Text>
            <Text style={styles.modeBtnTitle}>GRANDMASTER</Text>
            <Text style={styles.modeBtnDesc}>No indicators</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Play Button ────────────────────────────── */}
      <TouchableOpacity
        style={styles.playBtn}
        onPress={onPlay}
        accessibilityLabel="Start game"
        accessibilityRole="button"
      >
        <LinearGradient
          colors={['#ffd700', '#ff9900']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.playBtnGradient}
        >
          <Text style={styles.playBtnText}>♞  PLAY</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* ── Secondary Buttons ──────────────────────── */}
      <View style={styles.secondaryRow}>
        <TouchableOpacity style={styles.secondaryBtn} onPress={onShop}>
          <Text style={styles.secondaryBtnText}>🎨 SKINS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={onLeaderboard}>
          <Text style={styles.secondaryBtnText}>🏆 SCORES</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={onSettings}>
          <Text style={styles.secondaryBtnText}>⚙️ SETTINGS</Text>
        </TouchableOpacity>
      </View>

      {/* ── Chess board decoration ─────────────────── */}
      <View style={styles.boardDecoration} pointerEvents="none">
        {Array.from({ length: 4 }, (_, row) =>
          Array.from({ length: 8 }, (_, col) => (
            <View
              key={`${row}-${col}`}
              style={[
                styles.decoSquare,
                (row + col) % 2 === 0
                  ? styles.decoSquareLight
                  : styles.decoSquareDark,
              ]}
            />
          )),
        )}
      </View>
    </LinearGradient>
  );
}

const DECO_SQ = 18;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  titleIcon: {
    fontSize: 72,
    color: COLORS.uiPrimary,
    textShadowColor: COLORS.nakamula,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  title: {
    fontSize: 52,
    fontWeight: '900',
    color: COLORS.uiPrimary,
    letterSpacing: 8,
    textShadowColor: '#ff9900',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
    lineHeight: 56,
  },
  subtitle: {
    fontSize: 36,
    fontWeight: '300',
    color: COLORS.uiText,
    letterSpacing: 14,
    marginTop: -4,
  },
  tagline: {
    fontSize: 13,
    color: COLORS.uiDim,
    letterSpacing: 3,
    marginTop: 8,
    fontStyle: 'italic',
  },
  highScoreBlock: {
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'rgba(255,215,0,0.1)',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
  },
  highScoreLabel: {
    fontSize: 10,
    color: COLORS.uiDim,
    letterSpacing: 2,
    fontWeight: '700',
  },
  highScoreValue: {
    fontSize: 24,
    color: COLORS.nakamula,
    fontWeight: '900',
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  currencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  currencySymbol: { fontSize: 14 },
  currencyAmount: { fontSize: 14, fontWeight: '700' },
  modeSelector: {
    width: '90%',
    marginBottom: 20,
  },
  modeSelectorLabel: {
    fontSize: 10,
    color: COLORS.uiDim,
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '700',
  },
  modeButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  modeBtn: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modeBtnActive: {
    backgroundColor: 'rgba(68,255,153,0.15)',
    borderColor: COLORS.safe,
  },
  modeBtnActiveGM: {
    backgroundColor: 'rgba(255,215,0,0.15)',
    borderColor: COLORS.nakamula,
  },
  modeBtnIcon: { fontSize: 22, marginBottom: 4 },
  modeBtnTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.uiText,
    letterSpacing: 1,
  },
  modeBtnDesc: {
    fontSize: 9,
    color: COLORS.uiDim,
    marginTop: 2,
  },
  playBtn: {
    width: '85%',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
    elevation: 8,
    shadowColor: '#ffd700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },
  playBtnGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#000',
    letterSpacing: 4,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  secondaryBtnText: {
    fontSize: 13,
    color: COLORS.uiText,
    fontWeight: '600',
  },
  boardDecoration: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: DECO_SQ * 8,
    opacity: 0.08,
  },
  decoSquare: { width: DECO_SQ, height: DECO_SQ },
  decoSquareLight: { backgroundColor: '#c8b560' },
  decoSquareDark: { backgroundColor: '#7a5c2e' },
});
