// ─────────────────────────────────────────────────
//  Knight Runner — App Navigator
//  Simple screen-stack coordinator (no React Navigation)
// ─────────────────────────────────────────────────
import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useGameStore } from './store/gameStore';
import { useAdManager } from './hooks/useAdManager';
import { useSoundManager } from './hooks/useSoundManager';
import { useHaptics } from './hooks/useHaptics';
import { MainMenuScreen } from './screens/MainMenuScreen';
import { GameScreen } from './screens/GameScreen';
import { DeathScreen } from './screens/DeathScreen';
import { PauseScreen } from './screens/PauseScreen';
import { ShopScreen } from './screens/ShopScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { COLORS } from './constants';

type Screen = 'menu' | 'game' | 'death' | 'shop' | 'leaderboard' | 'settings';

export function AppNavigator() {
  const [screen, setScreen] = useState<Screen>('menu');
  const startGame = useGameStore((s) => s.startGame);
  const loadPersisted = useGameStore((s) => s.loadPersisted);
  const status = useGameStore((s) => s.status);
  const preferences = useGameStore((s) => s.preferences);

  // Initialize ads
  useAdManager();

  // Wire sound + haptics at root level (reads preferences from store)
  useSoundManager(preferences.soundEnabled);
  useHaptics(preferences.hapticsEnabled);

  // Load saved data on mount
  useEffect(() => {
    loadPersisted();
  }, []);

  // ── Handlers ────────────────────────────────────

  const handlePlay = useCallback(() => {
    startGame();
    setScreen('game');
  }, [startGame]);

  const handleDeath = useCallback(() => {
    setScreen('death');
  }, []);

  const handleRestart = useCallback(() => {
    startGame();
    setScreen('game');
  }, [startGame]);

  const handleMenu = useCallback(() => {
    setScreen('menu');
  }, []);

  const handlePause = useCallback(() => {
    // PauseScreen is a Modal overlay on top of GameScreen
    // No screen change needed; the store drives it
  }, []);

  const handleResume = useCallback(() => {
    // Modal closes, game resumes
  }, []);

  const handleShop = useCallback(() => {
    setScreen('shop');
  }, []);

  const handleShopBack = useCallback(() => {
    setScreen(status === 'paused' ? 'game' : 'menu');
  }, [status]);

  const handleLeaderboard = useCallback(() => {
    setScreen('leaderboard');
  }, []);

  const handleLeaderboardBack = useCallback(() => {
    setScreen('menu');
  }, []);

  const handleSettings = useCallback(() => {
    setScreen('settings');
  }, []);

  const handleSettingsBack = useCallback(() => {
    setScreen('menu');
  }, []);

  // ── Render ──────────────────────────────────────

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <View style={styles.root}>
          {screen === 'menu' && (
            <MainMenuScreen
              onPlay={handlePlay}
              onShop={handleShop}
              onLeaderboard={handleLeaderboard}
              onSettings={handleSettings}
            />
          )}

          {(screen === 'game' || status === 'paused') && screen !== 'death' && screen !== 'shop' && (
            <GameScreen onDeath={handleDeath} onPause={handlePause} />
          )}

          {screen === 'death' && (
            <DeathScreen onRestart={handleRestart} onMenu={handleMenu} />
          )}

          {screen === 'shop' && <ShopScreen onBack={handleShopBack} />}

          {screen === 'leaderboard' && (
            <LeaderboardScreen onBack={handleLeaderboardBack} />
          )}

          {screen === 'settings' && (
            <SettingsScreen onBack={handleSettingsBack} />
          )}

          {/* Pause overlay (modal) — only when game is mounted */}
          {screen === 'game' && (
            <PauseScreen
              onResume={handleResume}
              onQuit={handleMenu}
              onShop={handleShop}
            />
          )}
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
});
