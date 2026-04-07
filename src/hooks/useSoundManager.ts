// ─────────────────────────────────────────────────
//  Knight Runner — Sound Manager
//  expo-av based audio system with:
//  • Preloaded one-shot SFX (jump, land, death, coin)
//  • Looping ambient background track
//  • Global sound-enabled gate (Settings toggle)
// ─────────────────────────────────────────────────
import { useEffect, useRef, useCallback } from 'react';
import { Audio, AVPlaybackSource } from 'expo-av';

// ─── Sound Key Type ───────────────────────────────

export type SoundKey = 'jump' | 'land' | 'death' | 'coin' | 'newHighScore';

// ─── Asset Map ────────────────────────────────────
// Using royalty-free generated tones until real assets are added.
// Replace require() paths with your actual audio files.
// Falls back gracefully if assets are missing.

const SOUND_ASSETS: Record<SoundKey, AVPlaybackSource> = {
  jump:         { uri: 'https://actions.google.com/sounds/v1/sports/tennis_ball_hit.ogg' },
  land:         { uri: 'https://actions.google.com/sounds/v1/impacts/wood_plank_flicks.ogg' },
  death:        { uri: 'https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg' },
  coin:         { uri: 'https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg' },
  newHighScore: { uri: 'https://actions.google.com/sounds/v1/cartoon/instrument_strum.ogg' },
};

const AMBIENT_ASSET: AVPlaybackSource = {
  uri: 'https://actions.google.com/sounds/v1/ambiences/castle_room.ogg',
};

// ─── Module-level sound cache ─────────────────────
// Kept outside React state so it persists across re-renders without closure issues.

type SoundCache = Partial<Record<SoundKey, Audio.Sound>>;
let _cache: SoundCache = {};
let _ambient: Audio.Sound | null = null;
let _soundEnabled = true;

// ─── Preloader ────────────────────────────────────

/**
 * Preloads all SFX into memory. Call once at game start.
 * Safe to call multiple times — skips already-loaded sounds.
 */
export async function preloadSounds(): Promise<void> {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });
  } catch {
    // Audio mode config is best-effort
  }

  const keys = Object.keys(SOUND_ASSETS) as SoundKey[];
  await Promise.allSettled(
    keys.map(async (key) => {
      if (_cache[key]) return; // already loaded
      try {
        const { sound } = await Audio.Sound.createAsync(SOUND_ASSETS[key], {
          shouldPlay: false,
          volume: sfxVolume(key),
        });
        _cache[key] = sound;
      } catch {
        // Missing asset — silently skip
      }
    }),
  );
}

/** Unload all sounds (call on app background/unmount) */
export async function unloadSounds(): Promise<void> {
  const keys = Object.keys(_cache) as SoundKey[];
  await Promise.allSettled(
    keys.map(async (key) => {
      try {
        await _cache[key]?.unloadAsync();
      } catch {}
    }),
  );
  _cache = {};

  try {
    await _ambient?.stopAsync();
    await _ambient?.unloadAsync();
  } catch {}
  _ambient = null;
}

/** Play a one-shot SFX. Fire-and-forget — never throws. */
export function playSound(key: SoundKey): void {
  if (!_soundEnabled) return;
  const sound = _cache[key];
  if (!sound) return;

  // Rewind and play without awaiting (non-blocking)
  sound
    .replayAsync()
    .catch(() => {});
}

/** Start the ambient background loop */
export async function startAmbient(): Promise<void> {
  if (!_soundEnabled) return;
  if (_ambient) return; // already running

  try {
    const { sound } = await Audio.Sound.createAsync(AMBIENT_ASSET, {
      shouldPlay: true,
      isLooping: true,
      volume: 0.18,
    });
    _ambient = sound;
  } catch {
    // Ambient is purely aesthetic — swallow errors
  }
}

/** Stop the ambient background loop */
export async function stopAmbient(): Promise<void> {
  try {
    await _ambient?.stopAsync();
  } catch {}
}

/** Enable or disable all sound output */
export function setSoundEnabled(enabled: boolean): void {
  _soundEnabled = enabled;
  if (!enabled) {
    stopAmbient();
  }
}

/** Read current enabled state */
export function isSoundEnabled(): boolean {
  return _soundEnabled;
}

// ─── Per-sound volume tuning ─────────────────────

function sfxVolume(key: SoundKey): number {
  switch (key) {
    case 'jump':         return 0.55;
    case 'land':         return 0.45;
    case 'death':        return 0.80;
    case 'coin':         return 0.60;
    case 'newHighScore': return 0.90;
    default:             return 0.60;
  }
}

// ─── React Hook ───────────────────────────────────

/**
 * useSoundManager — mounts once per app lifecycle.
 * Preloads all sounds on mount, unloads on unmount.
 * Returns `play` (stable ref) for use inside callbacks.
 */
export function useSoundManager(soundEnabled: boolean) {
  const loadedRef = useRef(false);

  // Sync enabled state into the module-level flag
  useEffect(() => {
    setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  // Preload on first mount
  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;

    preloadSounds().then(() => {
      if (soundEnabled) startAmbient();
    });

    return () => {
      unloadSounds();
      loadedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Start/stop ambient when toggle changes
  useEffect(() => {
    if (soundEnabled) {
      if (loadedRef.current) startAmbient();
    } else {
      stopAmbient();
    }
  }, [soundEnabled]);

  const play = useCallback((key: SoundKey) => {
    playSound(key);
  }, []);

  return { play };
}
