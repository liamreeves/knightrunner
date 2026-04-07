// ─────────────────────────────────────────────────
//  Knight Runner — Settings Screen
//  Sound / Haptics toggles, data reset, credits
// ─────────────────────────────────────────────────
import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/gameStore';
import { setSoundEnabled } from '../hooks/useSoundManager';
import { setHapticsEnabled } from '../hooks/useHaptics';
import { COLORS } from '../constants';

interface SettingsScreenProps {
  onBack: () => void;
}

// ─── Reusable row components ──────────────────────

interface ToggleRowProps {
  icon: string;
  label: string;
  description?: string;
  value: boolean;
  onToggle: (val: boolean) => void;
}

function ToggleRow({ icon, label, description, value, onToggle }: ToggleRowProps) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingIconWrap}>
        <Text style={styles.settingIcon}>{icon}</Text>
      </View>
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
        {description ? (
          <Text style={styles.settingDesc}>{description}</Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: 'rgba(255,255,255,0.1)', true: COLORS.uiPrimary }}
        thumbColor={value ? '#ffffff' : COLORS.uiDim}
        ios_backgroundColor="rgba(255,255,255,0.1)"
      />
    </View>
  );
}

interface ButtonRowProps {
  icon: string;
  label: string;
  description?: string;
  color?: string;
  onPress: () => void;
}

function ButtonRow({ icon, label, description, color = COLORS.uiText, onPress }: ButtonRowProps) {
  return (
    <TouchableOpacity style={styles.settingRow} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.settingIconWrap}>
        <Text style={styles.settingIcon}>{icon}</Text>
      </View>
      <View style={styles.settingInfo}>
        <Text style={[styles.settingLabel, { color }]}>{label}</Text>
        {description ? (
          <Text style={styles.settingDesc}>{description}</Text>
        ) : null}
      </View>
      <Text style={[styles.settingChevron, { color }]}>›</Text>
    </TouchableOpacity>
  );
}

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

function Divider() {
  return <View style={styles.divider} />;
}

// ─── Main Screen ──────────────────────────────────

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const insets = useSafeAreaInsets();
  const preferences = useGameStore((s) => s.preferences);
  const setPreferences = useGameStore((s) => s.setPreferences);
  const resetAllData = useGameStore((s) => s.resetAllData);

  // ── Sound toggle ──────────────────────────────
  const handleSoundToggle = useCallback(
    (val: boolean) => {
      setSoundEnabled(val);           // sync module-level flag immediately
      setPreferences({ soundEnabled: val });
    },
    [setPreferences],
  );

  // ── Haptics toggle ────────────────────────────
  const handleHapticsToggle = useCallback(
    (val: boolean) => {
      setHapticsEnabled(val);         // sync module-level flag immediately
      setPreferences({ hapticsEnabled: val });
    },
    [setPreferences],
  );

  // ── Reset all data ────────────────────────────
  const handleReset = useCallback(() => {
    Alert.alert(
      'Reset All Data',
      'This will permanently delete your save data, Rook Bucks, and leaderboard scores. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: async () => {
            await resetAllData();
            Alert.alert('Reset Complete', 'All data has been cleared.');
          },
        },
      ],
    );
  }, [resetAllData]);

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
        <Text style={styles.headerTitle}>⚙️ SETTINGS</Text>
        <View style={{ width: 70 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Audio & Haptics ──── */}
        <SectionHeader title="AUDIO & HAPTICS" />
        <View style={styles.card}>
          <ToggleRow
            icon="🔊"
            label="Sound Effects"
            description="Jump, land, death, and coin sounds"
            value={preferences.soundEnabled}
            onToggle={handleSoundToggle}
          />
          <Divider />
          <ToggleRow
            icon="📳"
            label="Haptic Feedback"
            description={
              Platform.OS === 'ios'
                ? 'Tactile feedback for moves and events'
                : 'Vibration feedback for moves and events'
            }
            value={preferences.hapticsEnabled}
            onToggle={handleHapticsToggle}
          />
        </View>

        {/* ── Data ──── */}
        <SectionHeader title="DATA" />
        <View style={styles.card}>
          <ButtonRow
            icon="🗑️"
            label="Reset All Data"
            description="Clear scores, Rook Bucks, and leaderboard"
            color={COLORS.danger}
            onPress={handleReset}
          />
        </View>

        {/* ── About ──── */}
        <SectionHeader title="ABOUT" />
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>♞</Text>
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Knight Runner</Text>
              <Text style={styles.infoDesc}>Version 1.0.0</Text>
            </View>
          </View>
          <Divider />
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>♟</Text>
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Game Mode</Text>
              <Text style={styles.infoDesc}>
                Squire Mode (casual) · Grandmaster Mode (strict)
              </Text>
            </View>
          </View>
          <Divider />
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🏆</Text>
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Engine</Text>
              <Text style={styles.infoDesc}>
                2.5-Move Solvability Engine · Always beatable boards
              </Text>
            </View>
          </View>
        </View>

        {/* Credits */}
        <Text style={styles.credits}>
          Built with Expo · React Native · Zustand{'\n'}
          Sound design: placeholder (replace before shipping)
        </Text>
      </ScrollView>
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

  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },

  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.uiDim,
    letterSpacing: 2,
    marginBottom: 8,
    marginLeft: 4,
    marginTop: 20,
  },

  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingIconWrap: {
    width: 32,
    alignItems: 'center',
  },
  settingIcon: {
    fontSize: 18,
  },
  settingInfo: {
    flex: 1,
    marginLeft: 12,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.uiText,
    letterSpacing: 0.3,
  },
  settingDesc: {
    fontSize: 11,
    color: COLORS.uiDim,
    marginTop: 2,
    lineHeight: 16,
  },
  settingChevron: {
    fontSize: 20,
    marginLeft: 8,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  infoIcon: {
    fontSize: 18,
    width: 32,
    textAlign: 'center',
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.uiText,
    letterSpacing: 0.2,
  },
  infoDesc: {
    fontSize: 11,
    color: COLORS.uiDim,
    marginTop: 2,
    lineHeight: 16,
  },

  divider: {
    height: 0.5,
    backgroundColor: 'rgba(255,255,255,0.07)',
    marginLeft: 60,
  },

  credits: {
    textAlign: 'center',
    fontSize: 11,
    color: 'rgba(136,136,153,0.4)',
    marginTop: 32,
    lineHeight: 18,
    letterSpacing: 0.5,
  },
});
