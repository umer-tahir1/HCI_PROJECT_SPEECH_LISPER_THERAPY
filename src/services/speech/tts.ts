import * as Speech from 'expo-speech';
import type { TtsService } from '../../types';
import { useSettingsStore } from '../../store/settingsStore';
import { pickVoice, type VoiceChoice } from './voices';

const LANGUAGE = 'en-US';
const SYLLABLE_PAUSE_MS = 350;
const SYLLABLE_RATE_FACTOR = 0.8; // syllables are spoken a bit slower than normal speech

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// The phone's voice list is read once, then the best voice per setting is remembered.
let voiceList: Promise<Speech.Voice[]> | null = null;
const chosen = new Map<string, VoiceChoice>();
// Goes up on every stop(), so speech that was still looking up its voice never starts late.
let stopCount = 0;

function loadVoices(): Promise<Speech.Voice[]> {
  if (!voiceList) {
    voiceList = Speech.getAvailableVoicesAsync().catch(() => [] as Speech.Voice[]);
  }
  return voiceList;
}

/** Voice (and pitch) for the playing child's "Voice" setting (female / male). */
async function voiceOptions(): Promise<{ voice?: string; pitch?: number }> {
  const want = useSettingsStore.getState().settings?.voice ?? 'female';
  let pick = chosen.get(want);
  if (!pick) {
    pick = pickVoice(await loadVoices(), want);
    chosen.set(want, pick);
  }
  return { voice: pick.identifier, pitch: pick.pitch };
}

function say(text: string, rate: number): Promise<'done' | 'stopped'> {
  const startedAt = stopCount;
  return voiceOptions().then(
    (voice) =>
      new Promise((resolve) => {
        if (stopCount !== startedAt) return resolve('stopped');
        Speech.speak(text, {
          language: LANGUAGE,
          rate,
          ...voice,
          onDone: () => resolve('done'),
          onStopped: () => resolve('stopped'),
          onError: () => resolve('done'), // never block the session because speech failed
        });
      }),
  );
}

export const tts: TtsService = {
  async speak(text, opts) {
    const result = await say(text, opts?.rate ?? 0.85);
    if (result === 'done') opts?.onDone?.(); // stopped on purpose: do not report "done"
  },

  async speakSyllables(syllables, opts) {
    const rate = Math.max(0.5, (opts?.rate ?? 0.85) * SYLLABLE_RATE_FACTOR);
    for (const syllable of syllables) {
      if ((await say(syllable, rate)) === 'stopped') return;
      await wait(SYLLABLE_PAUSE_MS);
    }
  },

  stop() {
    stopCount += 1;
    Speech.stop();
  },
};
