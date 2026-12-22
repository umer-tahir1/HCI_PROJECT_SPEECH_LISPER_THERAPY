export const DISCLAIMER =
  'SoundSprout is a practice helper, not a medical tool. Please work with a speech-language pathologist for therapy.';

export const PRIVACY_NOTE =
  'Your child’s voice is never recorded. It stays on this phone, unless you turn on online speech recognition in Settings. Then the phone’s speech service receives it. Saved to your account: your child’s name, animal, age group, practice type, interests, settings, practised words and scores. No recordings, no transcripts.';

export const TRACK_LABELS = {
  lisp: 'Lisp (s, z, th sounds)',
  autism: 'Autism (calm, gentle practice)',
  both: 'Both lisp and autism',
  general: 'Not sure yet (general practice)',
} as const;

export const SOUND_LABELS = {
  s: '/s/ as in sun',
  z: '/z/ as in zebra',
  th: '/th/ as in tooth',
} as const;
