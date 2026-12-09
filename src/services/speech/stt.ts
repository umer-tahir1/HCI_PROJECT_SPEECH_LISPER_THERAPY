import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { useSettingsStore } from '../../store/settingsStore';
import type { SttService } from '../../types';
import {
  SttUnavailableError,
  averageVolume,
  chooseRecognizer,
  isQuietError,
  pickTranscripts,
} from './sttHelpers';

// PRIVACY: audio is never recorded or saved (no `recordingOptions`), and transcripts are
// returned to the caller to be scored and thrown away. Nothing here writes to disk or network
// unless the parent turned on `allowOnlineSpeech` and the phone has no on-device model.

const LANGUAGE = 'en-US';
const VOLUME_INTERVAL_MS = 100;
const volumeListeners = new Set<(v: number) => void>();

function support() {
  return {
    onDevice: ExpoSpeechRecognitionModule.supportsOnDeviceRecognition(),
    online: ExpoSpeechRecognitionModule.isRecognitionAvailable(),
  };
}

function recognizer() {
  const allowOnline = useSettingsStore.getState().settings?.allowOnlineSpeech ?? false;
  return chooseRecognizer(support(), allowOnline);
}

/** Start one recognition run, returning a cleanup that removes every listener. */
function run(
  options: Parameters<typeof ExpoSpeechRecognitionModule.start>[0],
  handlers: {
    onFinalResult?: (transcripts: string[]) => void;
    onVolume?: (v: number) => void;
    onEnd: () => void;
    onFatal: (message: string) => void;
  },
): () => void {
  const subs = [
    ExpoSpeechRecognitionModule.addListener('volumechange', (e) => {
      volumeListeners.forEach((cb) => cb(e.value));
      handlers.onVolume?.(e.value);
    }),
    ExpoSpeechRecognitionModule.addListener('result', (e) => {
      if (e.isFinal) handlers.onFinalResult?.(pickTranscripts(e.results));
    }),
    ExpoSpeechRecognitionModule.addListener('error', (e) => {
      if (!isQuietError(e.error)) handlers.onFatal(`${e.error}: ${e.message}`);
    }),
    ExpoSpeechRecognitionModule.addListener('end', () => handlers.onEnd()),
  ];
  ExpoSpeechRecognitionModule.start(options);
  return () => subs.forEach((s) => s.remove());
}

export const stt: SttService = {
  async isAvailable() {
    return support();
  },

  async requestPermission() {
    const res = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    return res.granted;
  },

  listen({ targetWord, timeoutMs = 6000 }) {
    const mode = recognizer();
    if (mode === 'none') return Promise.reject(new SttUnavailableError());

    return new Promise((resolve, reject) => {
      const startedAt = Date.now();
      let transcripts: string[] = [];
      let settled = false;
      let cleanup: () => void = () => {};
      let timer: ReturnType<typeof setTimeout> | undefined;

      const finish = (error?: Error) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        cleanup();
        if (error) reject(error);
        else resolve({ transcripts, durationMs: Date.now() - startedAt });
      };

      cleanup = run(
        {
          lang: LANGUAGE,
          interimResults: false,
          maxAlternatives: 5,
          continuous: false,
          addsPunctuation: false,
          contextualStrings: [targetWord],
          requiresOnDeviceRecognition: mode === 'on-device',
          volumeChangeEventOptions: { enabled: true, intervalMillis: VOLUME_INTERVAL_MS },
        },
        {
          onFinalResult: (t) => {
            transcripts = t;
          },
          onEnd: () => finish(),
          onFatal: (message) => finish(new Error(message)),
        },
      );
      timer = setTimeout(() => ExpoSpeechRecognitionModule.stop(), timeoutMs);
    });
  },

  onVolume(cb) {
    volumeListeners.add(cb);
    return () => {
      volumeListeners.delete(cb);
    };
  },

  calibrate(durationMs) {
    // If no recogniser is allowed we skip quietly: onboarding must not get stuck.
    if (recognizer() === 'none') return Promise.resolve({ baselineVolume: 0 });
    const mode = recognizer();

    return new Promise((resolve) => {
      const readings: number[] = [];
      let settled = false;
      let cleanup: () => void = () => {};
      let timer: ReturnType<typeof setTimeout> | undefined;

      const finish = () => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        cleanup();
        resolve({ baselineVolume: averageVolume(readings) });
      };

      cleanup = run(
        {
          lang: LANGUAGE,
          interimResults: false,
          continuous: true,
          requiresOnDeviceRecognition: mode === 'on-device',
          volumeChangeEventOptions: { enabled: true, intervalMillis: VOLUME_INTERVAL_MS },
        },
        { onVolume: (v) => readings.push(v), onEnd: finish, onFatal: finish },
      );
      timer = setTimeout(() => ExpoSpeechRecognitionModule.stop(), durationMs);
    });
  },

  stop() {
    ExpoSpeechRecognitionModule.abort();
  },
};
