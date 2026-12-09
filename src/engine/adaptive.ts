import type { AttemptResult } from '../types';

export type NextAction =
  | 'next' // move to the next word
  | 'retry' // try the same word again
  | 'retry_with_help'; // say the word slowly in syllables, then try again

export interface DecideInput {
  result: AttemptResult;
  attemptNo: number; // 1-based
  maxTries: number;
  adaptiveEnabled: boolean;
}

/** What to do after one attempt. The child is never stuck: after maxTries we move on kindly. */
export function decideNext({
  result,
  attemptNo,
  maxTries,
  adaptiveEnabled,
}: DecideInput): NextAction {
  if (result === 'correct') return 'next';
  if (attemptNo >= maxTries) return 'next';
  if (!adaptiveEnabled) return 'retry';
  if (result === 'close') return 'retry';
  return 'retry_with_help';
}

export type Difficulty = 'easier' | 'same' | 'harder';

/** Look at the last few attempts (close counts as half) and suggest a difficulty. */
export function suggestDifficulty(recent: AttemptResult[], window = 5): Difficulty {
  const last = recent.slice(-window);
  if (last.length < window) return 'same';
  const score =
    last.reduce((s, r) => s + (r === 'correct' ? 1 : r === 'close' ? 0.5 : 0), 0) / last.length;
  if (score >= 0.8) return 'harder';
  if (score <= 0.3) return 'easier';
  return 'same';
}

/** Slower speech when the child struggles, a little faster when doing well. Clamped to 0.5–1.0. */
export function adaptedTtsRate(base: number, difficulty: Difficulty): number {
  const delta = difficulty === 'easier' ? -0.1 : difficulty === 'harder' ? 0.05 : 0;
  return Math.max(0.5, Math.min(1, Math.round((base + delta) * 100) / 100));
}
