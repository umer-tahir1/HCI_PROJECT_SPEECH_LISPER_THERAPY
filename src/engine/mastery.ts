import type { Attempt, LevelProgress, WordProgress } from '../types';

export const MASTERY_SESSIONS = 2; // correct in this many different sessions
export const MASTERY_STREAK = 2; // and the last answers were correct

/** Update one word's progress after an attempt. Close attempts never break a streak. */
export function applyAttempt(
  prev: WordProgress | undefined,
  attempt: Pick<Attempt, 'childId' | 'wordId' | 'result'>,
  firstCorrectThisSession: boolean,
  nowIso: string,
): WordProgress {
  const base: WordProgress = prev ?? {
    childId: attempt.childId,
    wordId: attempt.wordId,
    attempts: 0,
    successes: 0,
    streak: 0,
    correctSessions: 0,
    mastered: false,
    lastSeen: nowIso,
  };
  const correct = attempt.result === 'correct';
  const missed = attempt.result === 'try_again' || attempt.result === 'no_speech';
  const streak = correct ? base.streak + 1 : missed ? 0 : base.streak;
  const correctSessions = base.correctSessions + (correct && firstCorrectThisSession ? 1 : 0);
  return {
    ...base,
    attempts: base.attempts + 1,
    successes: base.successes + (correct ? 1 : 0),
    streak,
    correctSessions,
    mastered: base.mastered || (correctSessions >= MASTERY_SESSIONS && streak >= MASTERY_STREAK),
    lastSeen: nowIso,
  };
}

/** 0 stars only if nothing was practised. Finishing always earns at least 1 star. */
export function starsForSession(correct: number, close: number, practiced: number): 0 | 1 | 2 | 3 {
  if (practiced <= 0) return 0;
  const score = (correct + 0.5 * close) / practiced;
  return score >= 0.8 ? 3 : score >= 0.5 ? 2 : 1;
}

/** 2 or more stars unlocks the next level. (Phase 2 may refine this.) */
export function unlocksNextLevel(stars: number): boolean {
  return stars >= 2;
}

/** The child's current level: the highest unlocked one (level 1 if nothing saved yet). */
export function currentLevel(progress: LevelProgress[]): number {
  const unlocked = progress.filter((p) => p.unlocked).map((p) => p.level);
  return unlocked.length ? Math.max(...unlocked) : 1;
}
