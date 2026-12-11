import type { Track } from '../types';

export interface TrackConfig {
  wordsPerSession: number;
  warmupWords: number;
  correctThreshold: number; // similarity 0..1
  closeThreshold: number;
  maxTriesPerWord: number;
  calmTriggerScore: number; // frustration score that opens Calm-Down Mode
  pauseBetweenStepsMs: number;
  defaultVisualIntensity: 'bright' | 'soft';
  defaultAnimationLevel: 'full' | 'reduced' | 'none';
  defaultTtsRate: number;
  useLispWords: boolean; // true → LevelDef.lispWordIds
  lispSubstitutionIsCorrect: boolean; // autism-only: a lisp sound still counts as correct
  scheduleAlwaysVisible: boolean;
}

export const TRACKS: Record<Track, TrackConfig> = {
  lisp: {
    wordsPerSession: 8,
    warmupWords: 3,
    correctThreshold: 0.75,
    closeThreshold: 0.45,
    maxTriesPerWord: 3,
    calmTriggerScore: 4,
    pauseBetweenStepsMs: 1000,
    defaultVisualIntensity: 'bright',
    defaultAnimationLevel: 'full',
    defaultTtsRate: 0.85,
    useLispWords: true,
    lispSubstitutionIsCorrect: false,
    scheduleAlwaysVisible: false,
  },
  autism: {
    wordsPerSession: 5,
    warmupWords: 2,
    correctThreshold: 0.55,
    closeThreshold: 0.3,
    maxTriesPerWord: 2,
    calmTriggerScore: 2, // LOW on purpose
    pauseBetweenStepsMs: 2500,
    defaultVisualIntensity: 'soft',
    defaultAnimationLevel: 'reduced',
    defaultTtsRate: 0.7,
    useLispWords: false,
    lispSubstitutionIsCorrect: true,
    scheduleAlwaysVisible: true,
  },
  both: {
    wordsPerSession: 5,
    warmupWords: 2,
    correctThreshold: 0.55,
    closeThreshold: 0.3,
    maxTriesPerWord: 2,
    calmTriggerScore: 2, // LOW on purpose
    pauseBetweenStepsMs: 2500,
    defaultVisualIntensity: 'soft',
    defaultAnimationLevel: 'reduced',
    defaultTtsRate: 0.7,
    useLispWords: true,
    lispSubstitutionIsCorrect: false,
    scheduleAlwaysVisible: true,
  },
  general: {
    wordsPerSession: 8,
    warmupWords: 3,
    correctThreshold: 0.75,
    closeThreshold: 0.45,
    maxTriesPerWord: 3,
    calmTriggerScore: 4,
    pauseBetweenStepsMs: 1000,
    defaultVisualIntensity: 'bright',
    defaultAnimationLevel: 'full',
    defaultTtsRate: 0.85,
    useLispWords: false,
    lispSubstitutionIsCorrect: true,
    scheduleAlwaysVisible: false,
  },
};

export function getTrackConfig(track: Track): TrackConfig {
  return TRACKS[track];
}
