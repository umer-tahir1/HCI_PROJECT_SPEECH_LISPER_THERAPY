import * as Speech from 'expo-speech';
import type { TtsService } from '../../types';

const LANGUAGE = 'en-US';
const SYLLABLE_PAUSE_MS = 350;
const SYLLABLE_RATE_FACTOR = 0.8; // syllables are spoken a bit slower than normal speech

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const tts: TtsService = {
  speak(text, opts) {
    return new Promise<void>((resolve) => {
      const finish = () => {
        opts?.onDone?.();
        resolve();
      };
      Speech.speak(text, {
        language: LANGUAGE,
        rate: opts?.rate ?? 0.85,
        onDone: finish,
        onStopped: () => resolve(), // stopped on purpose: do not report "done"
        onError: () => resolve(), // never block the session because speech failed
      });
    });
  },

  async speakSyllables(syllables, opts) {
    const rate = Math.max(0.5, (opts?.rate ?? 0.85) * SYLLABLE_RATE_FACTOR);
    for (const syllable of syllables) {
      await new Promise<void>((resolve) => {
        Speech.speak(syllable, {
          language: LANGUAGE,
          rate,
          onDone: () => resolve(),
          onStopped: () => resolve(),
          onError: () => resolve(),
        });
      });
      await wait(SYLLABLE_PAUSE_MS);
    }
  },

  stop() {
    Speech.stop();
  },
};
