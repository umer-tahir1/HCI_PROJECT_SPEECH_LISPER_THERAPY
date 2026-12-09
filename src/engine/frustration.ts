import type { AttemptResult } from '../types';

export interface FrustrationState {
  score: number;
  tapTimes: number[]; // recent tap timestamps (ms)
  calmTriggers: number;
}

export const RAPID_TAP_COUNT = 3;
export const RAPID_TAP_WINDOW_MS = 1500;

export function initialFrustration(): FrustrationState {
  return { score: 0, tapTimes: [], calmTriggers: 0 };
}

/**
 * Misses and silence raise the score; successes lower it.
 * Each track has its own `calmTriggerScore` (autism / both = 2, lisp / general = 4).
 */
export function recordAttempt(state: FrustrationState, result: AttemptResult): FrustrationState {
  const delta = result === 'correct' ? -2 : result === 'close' ? -1 : 1;
  return { ...state, score: Math.max(0, state.score + delta) };
}

/** Fast repeated taps (3 within 1.5 s) count as one frustration point. */
export function recordTap(state: FrustrationState, nowMs: number): FrustrationState {
  const taps = [...state.tapTimes, nowMs].filter((t) => nowMs - t <= RAPID_TAP_WINDOW_MS);
  if (taps.length >= RAPID_TAP_COUNT) return { ...state, score: state.score + 1, tapTimes: [] };
  return { ...state, tapTimes: taps };
}

export function isFrustrated(state: FrustrationState, calmTriggerScore: number): boolean {
  return state.score >= calmTriggerScore;
}

/** Call when Calm-Down Mode opens: the child starts fresh afterwards. */
export function resetAfterCalm(state: FrustrationState): FrustrationState {
  return { score: 0, tapTimes: [], calmTriggers: state.calmTriggers + 1 };
}
