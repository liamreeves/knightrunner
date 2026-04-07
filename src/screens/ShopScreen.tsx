// ─────────────────────────────────────────────────
//  Knight Runner — Skins Shop Screen
//  Modular skin swapping with Nakamula economy
// ─────────────────────────────────────────────────
import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/gameStore';
import { COLORS, KNIGHT_SKINS } from '../constants';
import { KnightSkin } from '../types';

interface ShopScreenProps {
  onBack: () => void;
}

export function ShopScreen({ onBack }: ShopScreenProps) {
  const insets = useSafeAreaInsets();
  const economy = useGameStore((s) => s.economy);
  const ownedSkins = useGameStore((s) => s.ownedSkins);
  const equippedSkinId = useGameStore((s) => s.equippedSkinId);
  const purchaseSkin = useGameStore((s) => s.purchaseSkin);
  const equipSkin = useGameStore((s) => s.equipSkin);

  const handleSkinPress = useCallback(
    (skin: KnightSkin) => {
      if (ownedSkins.includes(skin.id)) {
        equipSkin(skin.id);
        return;
      }

      if (economy.nakamula < skin.cost) {
        Alert.alert(
          'Insufficient Nakamula',
          `You need ${skin.cost} 👑 NAK to unlock ${skin.name}.\nYou have ${economy.nakamula} 👑.`,
          [{ text: 'OK' }],
        );
        return;
      }

      Alert.alert(
        `Unlock ${skin.name}?`,
        `Cost: ${skin.cost} 👑 Nakamula\nBalance after: ${economy.nakamula - skin.cost} 👑`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Unlock!',
            onPress: () => purchaseSkin(skin.id),
          },
        ],
      );
    },
    [ownedSkins, economy.nakamula, equipSkin, purchaseSkin],
  );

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
        <Text style={styles.headerTitle}>🎨 SKINS SHOP</Text>
        <View style={styles.nakBalance}>
          <Text style={[styles.nakText, { color: COLORS.nakamula }]}>
            👑 {economy.nakamula}
          </Text>
        </View>
      </View>

      {/* Skin Grid */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.grid, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {KNIGHT_SKINS.map((skin) => {
          const owned = ownedSkins.includes(skin.id);
          const equipped = equippedSkinId === skin.id;
          const canAfford = economy.nakamula >= skin.cost;

          return (
            <TouchableOpacity
              key={skin.id}
              style={[
                styles.skinCard,
                equipped && styles.skinCardEquipped,
                !owned && !canAfford && styles.skinCardLocked,
              ]}
              onPress={() => handleSkinPress(skin)}
              accessibilityLabel={`${skin.name} skin${equipped ? ', equipped' : ''}`}
            >
              {/* Preview Circle */}
              <View
                style={[
                  styles.skinPreview,
                  { backgroundColor: skin.color },
                ]}
              >
                <Text
                  style={[
                    styles.skinPreviewSymbol,
                    { textShadowColor: skin.emissive },
                  ]}
                >
                  ♞
                </Text>
                {/* Glow ring */}
                <View
                  style={[styles.skinGlow, { borderColor: skin.emissive }]}
                />
              </View>

              {/* Info */}
              <View style={styles.skinInfo}>
                <Text style={styles.skinName}>{skin.name}</Text>
                <Text style={styles.skinVariant}>{skin.modelVariant.toUpperCase()}</Text>

                {equipped ? (
                  <View style={styles.equippedTag}>
                    <Text style={styles.equippedTagText}>✓ EQUIPPED</Text>
                  </View>
                ) : owned ? (
                  <View style={styles.ownedTag}>
                    <Text style={styles.ownedTagText}>OWNED — TAP TO EQUIP</Text>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.costTag,
                      !canAfford && styles.costTagCantAfford,
                    ]}
                  >
                    <Text
                      style={[
                        styles.costTagText,
                        !canAfford && { color: COLORS.danger },
                      ]}
                    >
                      👑 {skin.cost} NAK
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </LinearGradient>
  );
}

const PREVIEW_SIZE = 70;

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
  nakBalance: {
    backgroundColor: 'rgba(255,215,0,0.12)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
  },
  nakText: { fontSize: 14, fontWeight: '800' },
  scroll: { flex: 1 },
  grid: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  skinCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 14,
  },
  skinCardEquipped: {
    borderColor: COLORS.safe,
    backgroundColor: 'rgba(68,255,153,0.1)',
  },
  skinCardLocked: {
    opacity: 0.7,
  },
  skinPreview: {
    width: PREVIEW_SIZE,
    height: PREVIEW_SIZE,
    borderRadius: PREVIEW_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    position: 'relative',
  },
  skinPreviewSymbol: {
    fontSize: PREVIEW_SIZE * 0.7,
    color: '#fff',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
    lineHeight: PREVIEW_SIZE * 0.9,
  },
  skinGlow: {
    position: 'absolute',
    width: PREVIEW_SIZE + 6,
    height: PREVIEW_SIZE + 6,
    borderRadius: (PREVIEW_SIZE + 6) / 2,
    borderWidth: 2,
    opacity: 0.5,
  },
  skinInfo: { flex: 1, gap: 3 },
  skinName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.uiText,
    letterSpacing: 0.5,
  },
  skinVariant: {
    fontSize: 10,
    color: COLORS.uiDim,
    letterSpacing: 2,
    fontWeight: '600',
  },
  equippedTag: {
    marginTop: 6,
    backgroundColor: 'rgba(68,255,153,0.2)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  equippedTagText: {
    fontSize: 10,
    color: COLORS.safe,
    fontWeight: '800',
    letterSpacing: 1,
  },
  ownedTag: {
    marginTop: 6,
    backgroundColor: 'rgba(160,128,255,0.2)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  ownedTagText: {
    fontSize: 10,
    color: COLORS.uiSecondary,
    fontWeight: '700',
    letterSpacing: 1,
  },
  costTag: {
    marginTop: 6,
    backgroundColor: 'rgba(255,215,0,0.12)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
  },
  costTagCantAfford: {
    backgroundColor: 'rgba(255,51,68,0.1)',
    borderColor: 'rgba(255,51,68,0.3)',
  },
  costTagText: {
    fontSize: 12,
    color: COLORS.nakamula,
    fontWeight: '800',
  },
});
