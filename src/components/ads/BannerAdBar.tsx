// ─────────────────────────────────────────────────
//  Knight Runner — Banner Ad Component
// ─────────────────────────────────────────────────
import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getBannerId } from '../../hooks/useAdManager';
import { useGameStore } from '../../store/gameStore';

export function BannerAdBar() {
  const insets = useSafeAreaInsets();
  const bannerVisible = useGameStore((s) => s.ads.bannerVisible);
  const status = useGameStore((s) => s.status);

  // Hide banner on death screen (interstitial takes over)
  if (!bannerVisible || status === 'dead') return null;

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <BannerAd
        unitId={getBannerId()}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: false }}
        onAdFailedToLoad={(error) => {
          console.warn('Banner ad failed:', error.message);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 40,
  },
});
