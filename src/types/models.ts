export type AgeBand = '1-5' | '6-10';
export type Track = 'lisp' | 'autism' | 'both' | 'general'; // 'general' = parent chose "Not sure"
export type TargetSound = 's' | 'z' | 'th';
export type CategoryId =
  | 'animals'
  | 'fruits'
  | 'vegetables'
  | 'food'
  | 'vehicles'
  | 'body'
  | 'home'
  | 'clothes'
  | 'nature'
  | 'toys';
export type Stage = 'seed' | 'sprout' | 'bloom';

export interface Child {
  id: string;
  parentId: string;
  name: string;
  avatar: string; // avatar id, e.g. 'fox'
  ageBand: AgeBand;
  track: Track;
  interests: CategoryId[]; // favourite worlds, used to order words
  createdAt: string;
}

export interface ChildSettings {
  childId: string;
  soundOn: boolean;
  musicOn: boolean;
  animationLevel: 'full' | 'reduced' | 'none';
  visualIntensity: 'bright' | 'soft';
  ttsRate: number; // 0.5 – 1.0
  voice: 'female' | 'male';
  adaptiveEnabled: boolean; // parent can turn adaptive behaviour off
  calmModeEnabled: boolean;
  parentAssistMode: boolean; // parent taps result instead of speech recognition
  allowOnlineSpeech: boolean; // default false; true = allow phone's online recognizer if on-device unavailable
  baselineVolume: number; // from calibration (expo-speech-recognition volume scale ≈ -2..10)
}

export interface WordCard {
  id: string; // 'elephant'
  word: string; // 'elephant'
  syllables: string[]; // ['el','e','phant']
  category: CategoryId;
  level: number; // one-based level number
  targetSounds: TargetSound[]; // [] if none
  image: number; // require('...png') result
}

export interface LevelDef {
  level: number;
  stage: Stage;
  title: string;
  wordIds: string[]; // words used for 'autism' and 'general' tracks
  lispWordIds: string[]; // words with s/z/th used for 'lisp' and 'both' tracks
}

export type AttemptResult = 'correct' | 'close' | 'try_again' | 'no_speech';
export type DetectedIssue =
  | 's_as_th'
  | 'z_as_th'
  | 's_as_sh'
  | 'th_as_f'
  | 'th_as_s'
  | 'missing_syllable'
  | 'unclear';

export interface Evaluation {
  result: AttemptResult;
  similarity: number;
  detectedIssue?: DetectedIssue;
}

export interface Attempt {
  id: string;
  sessionId: string;
  childId: string;
  wordId: string;
  result: AttemptResult;
  similarity: number;
  detectedIssue?: DetectedIssue;
  responseMs: number;
  attemptNo: number;
  createdAt: string;
  // ⚠️ NO audio, NO transcript. Ever.
}

export interface WordProgress {
  childId: string;
  wordId: string;
  attempts: number;
  successes: number;
  streak: number;
  correctSessions: number;
  mastered: boolean;
  lastSeen: string;
}

export interface LevelProgress {
  childId: string;
  level: number;
  stars: 0 | 1 | 2 | 3;
  unlocked: boolean;
  completed: boolean;
}

export type ScheduleStep = 'warmup' | 'practice' | 'break' | 'reward';

export interface SessionSummary {
  sessionId: string;
  childId: string;
  wordsPracticed: number;
  correct: number;
  close: number;
  starsEarned: number; // 0..3 for this session
  newlyMastered: string[]; // word ids → become stickers
  levelUnlocked?: number; // set if a new level unlocked
  calmTriggers: number;
  durationSec: number;
}

export interface ChildStats {
  accuracyBySound: Record<TargetSound, number>; // 0..1
  accuracyOverall: number; // 0..1
  avgResponseMs: number;
  wordsMastered: number;
  currentLevel: number;
  minutesThisWeek: number;
  dailyMinutes: { date: string; minutes: number }[]; // last 7 days
  calmTriggers: number;
  sessionsCount: number;
}
