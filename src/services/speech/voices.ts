/**
 * Picks a phone voice for the "Voice" setting (female / male).
 *
 * Android does not say which voices are female or male, so we use the names of Google's
 * speech voices (the usual engine on Android). Voices stored on the phone ("local") are
 * preferred, so speaking works offline. If no known voice exists (another speech engine),
 * the default voice is used with a slightly higher or lower pitch instead.
 */
export type VoiceGender = 'female' | 'male';
export interface VoiceChoice {
  identifier?: string;
  pitch?: number;
}
interface PhoneVoice {
  identifier: string;
  language: string;
}

// Google speech voice codes, best first. en-US first, then en-GB.
const KNOWN: Record<VoiceGender, string[]> = {
  female: [
    'en-us-x-sfg',
    'en-us-x-tpf',
    'en-us-x-iob',
    'en-us-x-iog',
    'en-us-x-tpc',
    'en-gb-x-gba',
    'en-gb-x-gbc',
    'en-gb-x-gbg',
  ],
  male: ['en-us-x-iom', 'en-us-x-iol', 'en-us-x-tpd', 'en-gb-x-gbb', 'en-gb-x-gbd', 'en-gb-x-rjs'],
};

const FALLBACK_PITCH: Record<VoiceGender, number> = { female: 1.1, male: 0.8 };

export function pickVoice(voices: PhoneVoice[], gender: VoiceGender): VoiceChoice {
  const ids = new Set(voices.map((v) => v.identifier.toLowerCase()));
  for (const code of KNOWN[gender]) {
    for (const id of [`${code}-local`, `${code}-network`]) {
      if (ids.has(id)) {
        const match = voices.find((v) => v.identifier.toLowerCase() === id);
        return { identifier: match?.identifier };
      }
    }
  }
  return { pitch: FALLBACK_PITCH[gender] };
}
