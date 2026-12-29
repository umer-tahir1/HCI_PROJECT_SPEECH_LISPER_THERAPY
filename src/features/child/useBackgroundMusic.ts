import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useSettingsStore } from '../../store/settingsStore';

/**
 * Soft background music in the child's world, when the grown-up turned "Music" on
 * (HCI rule 6). It fades in and out slowly so it never surprises (rule 13), and stays
 * quiet under the app's voice.
 *
 * It does NOT play:
 * - in a practice session: the microphone is listening and the child needs to hear the word,
 * - in Calm-Down Mode: only the calm voice and breathing there,
 * - in the grown-up area, or while the app is in the background.
 */
const MUSIC = require('../../../assets/sounds/music.wav');
const LOUDNESS = 0.3; // the file itself is already quiet
const FADE_MS = 1500;
const FADE_STEP_MS = 75;
const QUIET_SCREENS = ['session', 'calm', 'games'];

let player: AudioPlayer | null = null;
let fade: ReturnType<typeof setInterval> | null = null;

function getPlayer(): AudioPlayer | null {
  if (player) return player;
  try {
    player = createAudioPlayer(MUSIC);
    player.loop = true;
    player.volume = 0;
    return player;
  } catch {
    return null; // no audio module (tests, web): no music
  }
}

/** Slowly moves the volume to `target`; pauses when it reaches silence. */
function fadeTo(target: number) {
  const p = target > 0 ? getPlayer() : player;
  if (!p) return;
  if (fade) clearInterval(fade);
  try {
    if (target > 0 && !p.playing) p.play();
  } catch {
    return;
  }
  const step = (LOUDNESS * FADE_STEP_MS) / FADE_MS;
  fade = setInterval(() => {
    try {
      const v = p.volume;
      const next = v < target ? Math.min(target, v + step) : Math.max(target, v - step);
      p.volume = next;
      if (next === target) {
        if (fade) clearInterval(fade);
        fade = null;
        if (target === 0) p.pause();
      }
    } catch {
      if (fade) clearInterval(fade);
      fade = null;
    }
  }, FADE_STEP_MS);
}

/** Call once in the child area's layout. */
export function useBackgroundMusic(): void {
  const segments = useSegments() as string[];
  const musicOn = useSettingsStore((s) => s.settings?.musicOn ?? false);
  const [active, setActive] = useState(AppState.currentState === 'active');

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);

  const inChildWorld = segments[0] === '(child)';
  const quietScreen = segments.some((s) => QUIET_SCREENS.includes(s));
  const play = musicOn && active && inChildWorld && !quietScreen;

  useEffect(() => {
    fadeTo(play ? LOUDNESS : 0);
  }, [play]);

  // Leaving the child area completely (sign out, onboarding): stop the music.
  useEffect(() => () => fadeTo(0), []);
}
