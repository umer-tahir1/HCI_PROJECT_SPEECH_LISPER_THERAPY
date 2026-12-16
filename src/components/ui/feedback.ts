import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../../store/settingsStore';

// Soft sound effects made by scripts/make-sounds.mjs. No buzzers anywhere (master plan §0).
const FILES = {
  tap: require('../../../assets/sounds/tap.wav'),
  success: require('../../../assets/sounds/success.wav'),
  gentle: require('../../../assets/sounds/gentle.wav'),
  cheer: require('../../../assets/sounds/cheer.wav'),
  calm: require('../../../assets/sounds/calm.wav'),
} as const;
export type SoundName = keyof typeof FILES;

const VOLUME: Record<SoundName, number> = {
  tap: 0.35,
  success: 0.6,
  gentle: 0.5,
  cheer: 0.6,
  calm: 0.5,
};

const players = new Map<SoundName, AudioPlayer>();

function player(name: SoundName): AudioPlayer | null {
  try {
    let p = players.get(name);
    if (!p) {
      p = createAudioPlayer(FILES[name]);
      p.volume = VOLUME[name];
      players.set(name, p);
    }
    return p;
  } catch {
    return null; // no audio module (tests, web): stay quiet
  }
}

/** Plays a soft sound, unless the grown-up turned sounds off (HCI rule 6). */
export function playSound(name: SoundName): void {
  if (!(useSettingsStore.getState().settings?.soundOn ?? true)) return;
  const p = player(name);
  if (!p) return;
  try {
    void p.seekTo(0);
    p.play();
  } catch {
    // a sound effect is never worth a crash
  }
}

/**
 * A light tap felt in the hand. Only with full animations: children on "gentle" or "still"
 * (often the autism track) get no buzzing in their hands.
 */
export function tapFeel(kind: 'light' | 'success' = 'light'): void {
  const level = useSettingsStore.getState().settings?.animationLevel ?? 'full';
  if (level !== 'full') return;
  const run =
    kind === 'success'
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  run.catch(() => {});
}
