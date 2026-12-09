import type { SttService, TtsService } from '../../types';

/** Silent and instant: the "app speaks" step costs no time on mocks. */
export const mockTts: TtsService = {
  async speak(_text, opts) {
    opts?.onDone?.();
  },
  async speakSyllables() {},
  stop() {},
};

export type MockHearing = 'correct' | 'lisp' | 'wrong' | 'silent';

/**
 * Scripted "child". Each listen() plays the next item, so a session shows variety:
 * clear words, a lisp-like sound, a wrong word and silence.
 */
export interface MockSttControl {
  script: MockHearing[];
  setScript(script: MockHearing[]): void;
  reset(): void;
}

const DEFAULT_SCRIPT: MockHearing[] = [
  'correct',
  'correct',
  'lisp',
  'correct',
  'silent',
  'correct',
];

export function createMockStt(delayMs = 400): { stt: SttService; control: MockSttControl } {
  let index = 0;
  const volumeCbs = new Set<(v: number) => void>();
  const control: MockSttControl = {
    script: [...DEFAULT_SCRIPT],
    setScript(script) {
      control.script = script;
      index = 0;
    },
    reset() {
      control.script = [...DEFAULT_SCRIPT];
      index = 0;
    },
  };

  const lispVersion = (w: string) => (w.includes('s') ? w.replace('s', 'th') : `${w}x`);

  const stt: SttService = {
    isAvailable: async () => ({ onDevice: true, online: true }),
    requestPermission: async () => true,
    async listen({ targetWord }) {
      const next = control.script[index % control.script.length];
      index += 1;
      volumeCbs.forEach((cb) => cb(next === 'silent' ? -1 : 5));
      await new Promise((r) => setTimeout(r, delayMs));
      const transcripts =
        next === 'correct'
          ? [targetWord]
          : next === 'lisp'
            ? [lispVersion(targetWord)]
            : next === 'wrong'
              ? ['xylophone']
              : [];
      return { transcripts, durationMs: delayMs };
    },
    onVolume(cb) {
      volumeCbs.add(cb);
      return () => {
        volumeCbs.delete(cb);
      };
    },
    calibrate: async () => ({ baselineVolume: 1.5 }),
    stop() {},
  };
  return { stt, control };
}
