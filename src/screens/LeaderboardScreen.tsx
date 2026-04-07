// ─────────────────────────────────────────────────
//  Knight Runner — Leaderboard Screen
//  Top 10 personal scores, loaded from AsyncStorage
// ─────────────────────────────────────────────────
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  loadLeaderboard,
  positionLabel,
  formatDate,
  LeaderboardEntry,
} from '../utils/leaderboard';
import { COLORS } from '../constants';

interface LeaderboardScreenProps {
  onBack: () => void;
}

// ─── Position styling ─────────────────────────────

const POSITION_STYLES: Record<number, { bg: string; border: string; labelColor: string }> = {
  0: { bg: 'rgba(255,215,0,0.15)',   border: COLORS.nakamula,  labelColor: '#ffd700' },
  1: { bg: 'rgba(180,180,195,0.12)', border: '#b0b0c8',        labelColor: '#c0c0d8' },
  2: { bg: 'rgba(180,100,40,0.12)',  border: '#cd7f32',        labelColor: '#cd7f32' },
};

function getPositionStyle(index: number) {
  return (
    POSITION_STYLES[index] ?? {
      bg: 'rgba(255,255,255,0.05)',
      border: 'rgba(255,255,255,0.1)',
      labelColor: COLORS.uiDim,
    }
  );
}

// ─── Empty State ──────────────────────────────────

function EmptyState() {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>♟</Text>
      <Text style={styles.emptyTitle}>No Scores Yet</Text>
      <Text style={styles.emptySubtitle}>
        Complete your first run to appear on the leaderboard.
      </Text>
    </View>
  );
}

// ─── Entry Row ────────────────────────────────────

function EntryRow({ entry, index }: { entry: LeaderboardEntry; index: number }) {
  const ps = getPositionStyle(index);
  const label = positionLabel(index);
  const dateStr = formatDate(entry.date);

  return (
    <View
      style={[
        styles.entryRow,
        { backgroundColor: ps.bg, borderColor: ps.border },
      ]}
    >
      {/* Position label */}
      <View style={styles.positionCol}>
        <Text style={[styles.positionLabel, { color: ps.labelColor }]}>
          {label}
        </Text>
      </View>

      {/* Score block */}
      <View style={styles.scoreCol}>
        <Text style={[styles.scoreValue, { color: ps.labelColor }]}>
          {entry.score.toLocaleString()}
        </Text>
        <Text style={styles.entryMeta}>
          Rank {entry.rankReached} · {dateStr}
        </Text>
      </View>

      {/* Medal glow for top 3 */}
      {index < 3 && (
        <View style={[styles.medalGlow, { backgroundColor: ps.labelColor }]} />
      )}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────

export function LeaderboardScreen({ onBack }: LeaderboardScreenProps) {
  const insets = useSafeAreaInsets();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await loadLeaderboard();
      setEntries(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRefresh = useCallback(() => load(true), [load]);

  return (
    <LinearGradient
      colors={['#0a0a1a', '#0d1a2e', '#100a20']}
      style={[styles.container, { paddingTop: insets.top }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← BACK</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🏆 LEADERBOARD</Text>
        <View style={styles.headerRight}>
          <Text style={styles.headerSub}>Personal Best</Text>
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendItem}>♛ 1st</Text>
        <Text style={styles.legendDot}>·</Text>
        <Text style={styles.legendItem}>♜ 2nd</Text>
        <Text style={styles.legendDot}>·</Text>
        <Text style={styles.legendItem}>♝ 3rd</Text>
        <Text style={styles.legendDot}>·</Text>
        <Text style={styles.legendItem}>♟ 4th–10th</Text>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.uiPrimary} />
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 24 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.uiPrimary}
              colors={[COLORS.uiPrimary]}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {entries.length === 0 ? (
            <EmptyState />
          ) : (
            entries.map((entry, index) => (
              <EntryRow key={entry.id} entry={entry} index={index} />
            ))
          )}

          {entries.length > 0 && (
            <Text style={styles.footerNote}>
              Top {entries.length} of all time · Pull to refresh
            </Text>
          )}
        </ScrollView>
      )}
    </LinearGradient>
  );
}

// ─── Styles ───────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  backBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8,
  },
  backBtnText: {
    fontSize: 13,
    color: COLORS.uiText,
    fontWeight: '700',
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.uiPrimary,
    letterSpacing: 2,
  },
  headerRight: { width: 80, alignItems: 'flex-end' },
  headerSub: {
    fontSize: 10,
    color: COLORS.uiDim,
    letterSpacing: 1,
  },

  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  legendItem: {
    fontSize: 11,
    color: COLORS.uiDim,
    fontWeight: '600',
  },
  legendDot: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.2)',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 8,
  },

  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    overflow: 'hidden',
    position: 'relative',
  },

  positionCol: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  positionLabel: {
    fontSize: 22,
    fontWeight: '900',
  },

  scoreCol: {
    flex: 1,
    marginLeft: 8,
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 28,
  },
  entryMeta: {
    fontSize: 11,
    color: COLORS.uiDim,
    marginTop: 2,
    letterSpacing: 0.5,
  },

  medalGlow: {
    position: 'absolute',
    right: -20,
    top: -20,
    width: 60,
    height: 60,
    borderRadius: 30,
    opacity: 0.08,
  },

  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12,
  },
  emptyIcon: {
    fontSize: 56,
    opacity: 0.4,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.uiDim,
    letterSpacing: 1,
  },
  emptySubtitle: {
    fontSize: 13,
    color: 'rgba(136,136,153,0.7)',
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 20,
  },

  footerNote: {
    textAlign: 'center',
    fontSize: 11,
    color: 'rgba(136,136,153,0.5)',
    marginTop: 8,
    letterSpacing: 1,
  },
});
