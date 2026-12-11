// Local storage keys. NOTE: audio and transcripts are never stored, only scores.
export const K = {
  children: (userId: string) => `children:${userId}`,
  settings: (childId: string) => `settings:${childId}`,
  sessions: (childId: string) => `sessions:${childId}`,
  attempts: (childId: string) => `attempts:${childId}`,
  wordProgress: (childId: string) => `wordProgress:${childId}`,
  levelProgress: (childId: string) => `levelProgress:${childId}`,
  queue: 'sync:queue',
  deadLetter: 'sync:deadLetter',
} as const;
