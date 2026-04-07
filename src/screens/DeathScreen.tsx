// ─────────────────────────────────────────────────
//  Knight Runner — Death Screen
//  Post-run summary with revive option and interstitial
// ─────────────────────────────────────────────────
import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated as RNAnimated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/gameStore';
import { COLORS, NAKAMULA_REVIVE_COST } from '../constants';
import { useAdManager } from '../hooks/useAdManager';

interface DeathScreenProps {
  onRestart: () => void;
  onMenu: () => void;
}

export function DeathScreen({ onRestart, onMenu }: DeathScreenProps) {
  const insets = useSafeAreaInsets();
  const score = useGameStore((s) => s.score);
  const highScore = useGameStore((s) => s.highScore);
  const furthestRank = useGameStore((s) => s.furthestRank);
  const economy = useGameStore((s) => s.economy);
  const revivePlayer = useGameStore((s) => s.revivePlayer);
  const secondLifeAvailable = useGameStore((s) => s.ads.secondLifeAvailable);
  const rewardedReady = useGameStore((s) => s.ads.rewardedReady);
  const { triggerPostRunInterstitial, watchAdForRevive } = useAdManager();

  const fadeAnim = React.useRef(new RNAnimated.Value(0)).current;
  const slideAnim = React.useRef(new RNAnimated.Value(40)).current;

  const isNewHighScore = score >= highScore && score > 0;
  const canNakRevive = economy.nakamula >= NAKAMULA_REVIVE_COST;

  useEffect(() => {
    // Trigger interstitial after a brief delay
    const timer = setTimeout(() => {
      triggerPostRunInterstitial();
    }, 1200);

    // Entrance animation
    RNAnimated.parallel([
      RNAnimated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      RNAnimated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    return () => clearTimeout(timer);
  }, []);

  const handleReviveWithAd = useCallback(() => {
    watchAdForRevive();
    // The AdManager will grant reward → then player manually clicks revive
  }, [watchAdForRevive]);

  const handleReviveWithNak = useCallback(() => {
    revivePlayer();
  }, [revivePlayer]);

  return (
    <LinearGradient
      colors={['#1a0000', '#0a0a1a', '#000511']}
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + 20 }]}
    >
      <RNAnimated.View
        style={[
          styles.content,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* ── Game Over Header ──────────────────────── */}
        <Text style={styles.deathIcon}>💀</Text>
        <Text style={styles.gameOverTitle}>GAME OVER</Text>
        {isNewHighScore && (
          <Text style={styles.newHighScore}>✨ NEW PERSONAL BEST! ✨</Text>
        )}

        {/* ── Stats Card ────────────────────────────── */}
        <View style={styles.statsCard}>
          <StatRow label="FINAL SCORE" value={score.toLocaleString()} accent={COLORS.uiPrimary} />
          <View style={styles.divider} />
          <StatRow label="BEST SCORE" value={highScore.toLocaleString()} accent={COLORS.uiDim} />
          <View style={styles.divider} />
          <StatRow label="RANK REACHED" value={`${furthestRank}`} accent={COLORS.rookBucks} />
          <View style={styles.divider} />
          <StatRow
            label="NAKAMULA BALANCE"
            value={`${economy.nakamula} 👑`}
            accent={COLORS.nakamula}
          />
        </View>

        {/* ── Revive Options ───────────────────────── */}
        {secondLifeAvailable && (
          <View style={styles.reviveSection}>
            <Text style={styles.reviveSectionTitle}>⚔️ SECOND LIFE</Text>

            {/* Watch ad for revive */}
            {rewardedReady && (
              <TouchableOpacity
                style={[styles.reviveBtn, styles.reviveBtnAd]}
                onPress={handleReviveWithAd}
              >
                <Text style={styles.reviveBtnText}>📺 Watch Ad — FREE Revive</Text>
              </TouchableOpacity>
            )}

            {/* Spend Nakamula */}
            <TouchableOpacity
              style={[
                styles.reviveBtn,
                styles.reviveBtnNak,
                !canNakRevive && styles.reviveBtnDisabled,
              ]}
              onPress={handleReviveWithNak}
              disabled={!canNakRevive}
            >
              <Text style={styles.reviveBtnText}>
                👑 {NAKAMULA_REVIVE_COST} NAK — Revive
              </Text>
              {!canNakRevive && (
                <Text style={styles.insufficientText}>Not enough Nakamula</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* ── Action Buttons ────────────────────────── */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.restartBtn} onPress={onRestart}>
            <LinearGradient
              colors={['#ffd700', '#ff9900']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.restartGradient}
            >
              <Text style={styles.restartText}>▶ PLAY AGAIN</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuBtn} onPress={onMenu}>
            <Text style={styles.menuBtnText}>⌂ MENU</Text>
          </TouchableOpacity>
        </View>
      </RNAnimated.View>
    </LinearGradient>
  );
}

function StatRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '88%',
    alignItems: 'center',
  },
  deathIcon: {
    fontSize: 60,
    marginBottom: 8,
  },
  gameOverTitle: {
    fontSize: 44,
    fontWeight: '900',
    color: COLORS.danger,
    letterSpacing: 6,
    textShadowColor: '#ff0000',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  newHighScore: {
    fontSize: 14,
    color: COLORS.nakamula,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 6,
    marginBottom: 4,
  },
  statsCard: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.uiDim,
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  divider: {
    height: 0.5,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  reviveSection: {
    width: '100%',
    marginTop: 16,
    gap: 8,
  },
  reviveSectionTitle: {
    fontSize: 12,
    color: COLORS.uiDim,
    letterSpacing: 2,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  reviveBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  reviveBtnAd: {
    backgroundColor: 'rgba(0,200,100,0.15)',
    borderColor: COLORS.safe,
  },
  reviveBtnNak: {
    backgroundColor: 'rgba(255,215,0,0.12)',
    borderColor: COLORS.nakamula,
  },
  reviveBtnDisabled: {
    opacity: 0.4,
  },
  reviveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.uiText,
    letterSpacing: 1,
  },
  insufficientText: {
    fontSize: 10,
    color: COLORS.danger,
    marginTop: 2,
  },
  actionRow: {
    width: '100%',
    marginTop: 20,
    gap: 10,
  },
  restartBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#ffd700',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  restartGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  restartText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#000',
    letterSpacing: 3,
  },
  menuBtn: {
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  menuBtnText: {
    fontSize: 16,
    color: COLORS.uiText,
    fontWeight: '600',
    letterSpacing: 2,
  },
});
