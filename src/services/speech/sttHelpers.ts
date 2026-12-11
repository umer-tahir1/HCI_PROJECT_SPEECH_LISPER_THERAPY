// Pure helpers for stt.ts so they can be unit-tested without the native module.

/** Thrown when no allowed recogniser exists (no on-device model and online speech is off). */
export class SttUnavailableError extends Error {
  constructor() {
    super('Speech recognition is not available on this phone with the current settings.');
    this.name = 'SttUnavailableError';
  }
}

/**
 * The phone has an on-device recogniser but its language model is not downloaded yet.
 * This is temporary: a download has been requested, so try again on the next word.
 */
export class SttModelMissingError extends Error {
  constructor() {
    super('The offline speech model for this language is not downloaded yet.');
    this.name = 'SttModelMissingError';
  }
}

/** Android: "language-not-supported: Requested language is supported, but not yet downloaded." */
export function isModelMissingError(message: string): boolean {
  return /not yet downloaded|language-not-supported|language-unavailable/i.test(message);
}

/**
 * Pick the on-device language: the preferred one if its offline model is installed,
 * otherwise any installed English model (e.g. en-GB). Practice words sound the same.
 * If no English model is installed, ask for the preferred one (its download is requested).
 */
export function chooseOnDeviceLocale(installed: string[], preferred = 'en-US'): string {
  const norm = (l: string) => l.replace('_', '-').toLowerCase();
  const hit = installed.find((l) => norm(l) === norm(preferred));
  if (hit) return hit;
  const anyEnglish = installed.find((l) => norm(l).startsWith('en'));
  return anyEnglish ?? preferred;
}

/** Error codes that just mean "the child said nothing / nothing matched". */
const QUIET_ERRORS = new Set(['no-speech', 'speech-timeout', 'aborted', 'interrupted']);
export function isQuietError(code: string): boolean {
  return QUIET_ERRORS.has(code);
}

/** Keep only non-empty transcripts. Nothing is stored; the caller scores and discards them. */
export function pickTranscripts(results: { transcript: string }[]): string[] {
  return results.map((r) => r.transcript.trim()).filter((t) => t.length > 0);
}

/** Average of the volume readings. Readings are on the roughly -2..10 scale. */
export function averageVolume(values: number[]): number {
  const valid = values.filter((v) => Number.isFinite(v));
  if (valid.length === 0) return 0;
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 100) / 100;
}

/** Decide how to recognise: on-device when possible, online only if the parent allowed it. */
export function chooseRecognizer(
  support: { onDevice: boolean; online: boolean },
  allowOnlineSpeech: boolean,
): 'on-device' | 'online' | 'none' {
  if (support.onDevice) return 'on-device';
  if (allowOnlineSpeech && support.online) return 'online';
  return 'none';
}
