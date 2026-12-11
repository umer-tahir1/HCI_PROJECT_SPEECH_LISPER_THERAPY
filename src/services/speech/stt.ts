import type { ExpoSpeechRecognitionModule as SpeechModuleType } from 'expo-speech-recognition';
import { useSettingsStore } from '../../store/settingsStore';
import { hasSpeechRecognition } from '../runtime';
import type { SttService } from '../../types';
import {
  SttModelMissingError,
  SttUnavailableError,
  averageVolume,
  chooseOnDeviceLocale,
  chooseRecognizer,
  isModelMissingError,
  isQuietError,
  pickTranscripts,
} from './sttHelpers';

// PRIVACY: audio is never recorded or saved (no `recordingOptions`), and transcripts are
// returned to the caller to be scored and thrown away. Nothing here writes to disk or network
// unless the parent turned on `allowOnlineSpeech` and the phone has no on-device model.

const LANGUAGE = 'en-US'; // preferred; any installed English model is used if this one is missing
const ON_DEVICE_SERVICE = 'com.google.android.as'; // Google's on-device recogniser on Android
const VOLUME_INTERVAL_MS = 100;
const volumeListeners = new Set<(v: number) => void>();

// The native module is loaded on first use, not at import. Expo Go does not ship it, so there
// it is null and speech recognition reports itself unavailable instead of crashing the app.
let speechModule: typeof SpeechModuleType | null | undefined;
function native(): typeof SpeechModuleType | null {
  if (speechModule === undefined && !hasSpeechRecognition()) speechModule = null;
  if (speechModule === undefined) {
    try {
      type Lib = { ExpoSpeechRecognitionModule: typeof SpeechModuleType };
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const lib = require('expo-speech-recognition') as Lib;
      speechModule = lib.ExpoSpeechRecognitionModule;
    } catch {
      speechModule = null;
    }
  }
  return speechModule;
}

/** The loaded native module; only call after recognizer() said one is available. */
function mod(): typeof SpeechModuleType {
  const m = native();
  if (!m) throw new SttUnavailableError();
  return m;
}

function support() {
  const m = native();
  if (!m) return { onDevice: false, online: false };
  return {
    onDevice: m.supportsOnDeviceRecognition(),
    online: m.isRecognitionAvailable(),
  };
}

// Asks Android (13+) once per app run to fetch the offline model for LANGUAGE. On Android 13 this
// opens a system "Download English (US)" dialog; on 14+ it downloads in the background.
let modelDownloadRequested = false;
function requestOfflineModel() {
  if (modelDownloadRequested) return;
  modelDownloadRequested = true;
  const m = native();
  if (!m || typeof m.androidTriggerOfflineModelDownload !== 'function') return;
  m.androidTriggerOfflineModelDownload({ locale: LANGUAGE }).catch(() => {
    modelDownloadRequested = false; // could not ask now: try again on the next word
  });
}

// The installed offline English model to use, found once and refreshed after a model error.
let onDeviceLocale: Promise<string> | null = null;
function localeFor(mode: 'on-device' | 'online'): Promise<string> {
  if (mode === 'online') return Promise.resolve(LANGUAGE);
  onDeviceLocale ??= (async () => {
    try {
      const { installedLocales } = await mod().getSupportedLocales({
        androidRecognitionServicePackage: ON_DEVICE_SERVICE,
      });
      return chooseOnDeviceLocale(installedLocales, LANGUAGE);
    } catch {
      return LANGUAGE; // older Android or another recogniser: just ask for the preferred one
    }
  })();
  return onDeviceLocale;
}

function recognizer() {
  const allowOnline = useSettingsStore.getState().settings?.allowOnlineSpeech ?? false;
  return chooseRecognizer(support(), allowOnline);
}

/** Start one recognition run, returning a cleanup that removes every listener. */
function run(
  options: Parameters<typeof SpeechModuleType.start>[0],
  handlers: {
    onFinalResult?: (transcripts: string[]) => void;
    onVolume?: (v: number) => void;
    onEnd: () => void;
    onFatal: (message: string) => void;
  },
): () => void {
  const subs = [
    mod().addListener('volumechange', (e) => {
      volumeListeners.forEach((cb) => cb(e.value));
      handlers.onVolume?.(e.value);
    }),
    mod().addListener('result', (e) => {
      if (e.isFinal) handlers.onFinalResult?.(pickTranscripts(e.results));
    }),
    mod().addListener('error', (e) => {
      if (!isQuietError(e.error)) handlers.onFatal(`${e.error}: ${e.message}`);
    }),
    mod().addListener('end', () => handlers.onEnd()),
  ];
  mod().start(options);
  return () => subs.forEach((s) => s.remove());
}

export const stt: SttService = {
  async isAvailable() {
    return support();
  },

  async requestPermission() {
    const m = native();
    if (!m) return false;
    const res = await m.requestPermissionsAsync();
    return res.granted;
  },

  listen({ targetWord, timeoutMs = 6000 }) {
    const mode = recognizer();
    if (mode === 'none') return Promise.reject(new SttUnavailableError());

    return localeFor(mode).then(
      (lang) =>
        new Promise((resolve, reject) => {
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
              lang,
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
              onFatal: (message) => {
                if (mode === 'on-device' && isModelMissingError(message)) {
                  onDeviceLocale = null; // look again next time: a model may have been installed
                  requestOfflineModel();
                  finish(new SttModelMissingError());
                } else finish(new Error(message));
              },
            },
          );
          timer = setTimeout(() => mod().stop(), timeoutMs);
        }),
    );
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
    if (mode === 'none') return Promise.resolve({ baselineVolume: 0 });

    return localeFor(mode).then(
      (lang) =>
        new Promise((resolve) => {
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
              lang,
              interimResults: false,
              continuous: true,
              requiresOnDeviceRecognition: mode === 'on-device',
              volumeChangeEventOptions: { enabled: true, intervalMillis: VOLUME_INTERVAL_MS },
            },
            { onVolume: (v) => readings.push(v), onEnd: finish, onFatal: finish },
          );
          timer = setTimeout(() => mod().stop(), durationMs);
        }),
    );
  },

  stop() {
    native()?.abort();
  },
};
