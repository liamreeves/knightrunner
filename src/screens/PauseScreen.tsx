// ─────────────────────────────────────────────────
//  Knight Runner — Pause Screen
// ─────────────────────────────────────────────────
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/gameStore';
import { COLORS } from '../constants';

interface PauseScreenProps {
  onResume: () => void;
  onQuit: () => void;
  onShop: () => void;
}

export function PauseScreen({ onResume, onQuit, onShop }: PauseScreenProps) {
  const insets = useSafeAreaInsets();
  const status = useGameStore((s) => s.status);
  const score = useGameStore((s) => s.score);
  const mode = useGameStore((s) => s.mode);
  const setMode = useGameStore((s) => s.setMode);
  const resumeGame = useGameStore((s) => s.resumeGame);

  const handleResume = () => {
    resumeGame();
    onResume();
  };

  return (
    <Modal visible={status === 'paused'} transparent animationType="fade">
      <View style={styles.overlay}>
        <LinearGradient
          colors={['#0a0a1a', '#12122a']}
          style={[styles.card, { paddingBottom: insets.bottom + 16 }]}
        >
          <Text style={styles.title}>⏸ PAUSED</Text>
          <Text style={styles.scoreText}>Score: {score.toLocaleString()}</Text>

          {/* Mode toggle */}
          <View style={styles.modeRow}>
            <Text style={styles.modeLabel}>Mode:</Text>
            <TouchableOpacity
              style={[
                styles.modeToggle,
                mode === 'squire' ? styles.modeToggleSquire : styles.modeToggleGM,
              ]}
              onPress={() => setMode(mode === 'squire' ? 'grandmaster' : 'squire')}
            >
              <Text style={styles.modeToggleText}>
                {mode === 'squire' ? '🛡 SQUIRE' : '👑 GRANDMASTER'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.resumeBtn} onPress={handleResume}>
            <Text style={styles.resumeText}>▶  RESUME</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.shopBtn} onPress={onShop}>
            <Text style={styles.shopText}>🎨  SKINS SHOP</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quitBtn} onPress={onQuit}>
            <Text style={styles.quitText}>⌂  QUIT TO MENU</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '82%',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: COLORS.uiPrimary,
    letterSpacing: 4,
    marginBottom: 6,
  },
  scoreText: {
    fontSize: 14,
    color: COLORS.uiDim,
    marginBottom: 20,
    letterSpacing: 1,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  modeLabel: {
    fontSize: 12,
    color: COLORS.uiDim,
    fontWeight: '600',
    letterSpacing: 1,
  },
  modeToggle: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  modeToggleSquire: {
    backgroundColor: 'rgba(68,255,153,0.15)',
    borderColor: COLORS.safe,
  },
  modeToggleGM: {
    backgroundColor: 'rgba(255,215,0,0.15)',
    borderColor: COLORS.nakamula,
  },
  modeToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.uiText,
    letterSpacing: 1,
  },
  resumeBtn: {
    width: '100%',
    paddingVertical: 16,
    backgroundColor: COLORS.uiPrimary,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  resumeText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#000',
    letterSpacing: 3,
  },
  shopBtn: {
    width: '100%',
    paddingVertical: 12,
    backgroundColor: 'rgba(160,128,255,0.2)',
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.uiSecondary,
  },
  shopText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.uiSecondary,
    letterSpacing: 2,
  },
  quitBtn: {
    width: '100%',
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  quitText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.uiText,
    letterSpacing: 2,
  },
});
