// ─────────────────────────────────────────────────
//  Knight Runner — Haptics Hook
//  Wraps expo-haptics with a global enabled gate.
//  Never throws — haptics are purely enhancement.
// ─────────────────────────────────────────────────
import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';

// ─── Module-level enabled flag ───────────────────
let _hapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean): void {
  _hapticsEnabled = enabled;
}

export function isHapticsEnabled(): boolean {
  return _hapticsEnabled;
}

// ─── Standalone trigger functions ────────────────
// These can be called from outside React components (e.g. store actions)

/** Light tap — on jump */
export function hapticJump(): void {
  if (!_hapticsEnabled) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/** Heavy thud — on death */
export function hapticDeath(): void {
  if (!_hapticsEnabled) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
}

/** Medium tap — on landing */
export function hapticLand(): void {
  if (!_hapticsEnabled) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}

/** Success notification — new high score */
export function hapticHighScore(): void {
  if (!_hapticsEnabled) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

/** Warning notification — invalid move */
export function hapticWarning(): void {
  if (!_hapticsEnabled) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
}

/** Error notification — out-of-bounds tap */
export function hapticError(): void {
  if (!_hapticsEnabled) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
}

// ─── React Hook ───────────────────────────────────

/**
 * useHaptics — returns stable callback refs for each haptic type.
 * Reads the `hapticsEnabled` prop to sync the module-level flag.
 */
export function useHaptics(hapticsEnabled: boolean) {
  // Sync into module-level flag (runs on every render, cheap)
  setHapticsEnabled(hapticsEnabled);

  return {
    hapticJump:      useCallback(hapticJump,      []),
    hapticDeath:     useCallback(hapticDeath,     []),
    hapticLand:      useCallback(hapticLand,      []),
    hapticHighScore: useCallback(hapticHighScore, []),
    hapticWarning:   useCallback(hapticWarning,   []),
    hapticError:     useCallback(hapticError,     []),
  };
}
