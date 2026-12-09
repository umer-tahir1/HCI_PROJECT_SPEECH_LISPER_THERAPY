// Pure helpers for stt.ts so they can be unit-tested without the native module.

/** Thrown when no allowed recogniser exists (no on-device model and online speech is off). */
export class SttUnavailableError extends Error {
  constructor() {
    super('Speech recognition is not available on this phone with the current settings.');
    this.name = 'SttUnavailableError';
  }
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
