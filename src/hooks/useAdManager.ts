// ─────────────────────────────────────────────────
//  Knight Runner — Ad Manager Hook
//  Manages Banner, Interstitial, and Rewarded Video Ads
// ─────────────────────────────────────────────────
import { useEffect, useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import {
  MobileAds,
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';
import { AD_IDS, ROOKBUCKS_REWARDED_AD, NAKAMULA_REWARDED_AD } from '../constants';
import { useGameStore } from '../store/gameStore';

// ─── Ad Unit Selection ────────────────────────────

function getAdUnit(android: string, ios: string): string {
  // In development, always use test IDs
  if (__DEV__) {
    return TestIds.BANNER; // overridden per-type below
  }
  return Platform.OS === 'ios' ? ios : android;
}

export function getInterstitialId(): string {
  if (__DEV__) return TestIds.INTERSTITIAL;
  return Platform.OS === 'ios'
    ? AD_IDS.INTERSTITIAL_IOS
    : AD_IDS.INTERSTITIAL_ANDROID;
}

export function getRewardedId(): string {
  if (__DEV__) return TestIds.REWARDED;
  return Platform.OS === 'ios'
    ? AD_IDS.REWARDED_IOS
    : AD_IDS.REWARDED_ANDROID;
}

export function getBannerId(): string {
  if (__DEV__) return TestIds.BANNER;
  return Platform.OS === 'ios'
    ? AD_IDS.BANNER_IOS
    : AD_IDS.BANNER_ANDROID;
}

// ─── Interstitial Manager ─────────────────────────

let _interstitial: InterstitialAd | null = null;

function loadInterstitial(
  onReady: () => void,
  onClosed: () => void,
) {
  _interstitial = InterstitialAd.createForAdRequest(getInterstitialId(), {
    requestNonPersonalizedAdsOnly: false,
  });

  const unsubLoaded = _interstitial.addAdEventListener(AdEventType.LOADED, () => {
    onReady();
  });
  const unsubClosed = _interstitial.addAdEventListener(AdEventType.CLOSED, () => {
    onClosed();
    unsubLoaded();
    unsubClosed();
    // Pre-load next
    loadInterstitial(onReady, onClosed);
  });

  _interstitial.load();
}

export function showInterstitial(): void {
  _interstitial?.show().catch(() => {});
}

// ─── Rewarded Ad Manager ──────────────────────────

let _rewarded: RewardedAd | null = null;

function loadRewarded(
  onReady: () => void,
  onEarned: (amount: number, type: 'rookBucks' | 'nakamula') => void,
  onClosed: () => void,
) {
  _rewarded = RewardedAd.createForAdRequest(getRewardedId(), {
    requestNonPersonalizedAdsOnly: false,
  });

  const unsubLoaded = _rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
    onReady();
  });

  _rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward) => {
    // reward.type is the currency name we set in AdMob console
    // Default: give Rook Bucks
    if (reward.type === 'nakamula') {
      onEarned(NAKAMULA_REWARDED_AD, 'nakamula');
    } else {
      onEarned(ROOKBUCKS_REWARDED_AD, 'rookBucks');
    }
  });

  _rewarded.addAdEventListener(AdEventType.CLOSED, () => {
    onClosed();
    unsubLoaded();
    loadRewarded(onReady, onEarned, onClosed);
  });

  _rewarded.load();
}

export function showRewarded(): void {
  _rewarded?.show().catch(() => {});
}

// ─── Hook ─────────────────────────────────────────

export function useAdManager() {
  const setAdState = useGameStore((s) => s.setAdState);
  const awardRookBucks = useGameStore((s) => s.awardRookBucks);
  const awardNakamula = useGameStore((s) => s.awardNakamula);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    // Initialize Mobile Ads SDK
    MobileAds()
      .initialize()
      .then(() => {
        // Load interstitial
        loadInterstitial(
          () => setAdState({ interstitialReady: true }),
          () => setAdState({ interstitialReady: false }),
        );

        // Load rewarded
        loadRewarded(
          () => setAdState({ rewardedReady: true }),
          (amount, type) => {
            if (type === 'nakamula') {
              awardNakamula(amount);
            } else {
              awardRookBucks(amount);
            }
          },
          () => setAdState({ rewardedReady: false }),
        );
      })
      .catch((err) => console.warn('AdMob init failed:', err));
  }, []);

  const triggerPostRunInterstitial = useCallback(() => {
    const { interstitialReady } = useGameStore.getState().ads;
    if (interstitialReady) {
      showInterstitial();
      setAdState({ interstitialReady: false });
    }
  }, []);

  const watchAdForRevive = useCallback(() => {
    const { rewardedReady } = useGameStore.getState().ads;
    if (rewardedReady) {
      showRewarded();
    }
  }, []);

  return { triggerPostRunInterstitial, watchAdForRevive, getBannerId };
}
