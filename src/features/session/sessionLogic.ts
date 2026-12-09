import { LEVELS } from '../../content';
import { unlocksNextLevel } from '../../engine/mastery';
import type { TrackConfig } from '../../config/tracks';
import type { AttemptResult, LevelProgress, SessionSummary, WordCard } from '../../types';

const RANK: Record<AttemptResult, number> = { correct: 3, close: 2, try_again: 1, no_speech: 0 };

/** The better of two results (correct > close > try_again > no_speech). */
export function betterResult(a: AttemptResult | undefined, b: AttemptResult): AttemptResult {
  return a !== undefined && RANK[a] >= RANK[b] ? a : b;
}

/** Calm tracks get more time to answer: no rushing (HCI rule 13). */
export function listenTimeoutMs(cfg: Pick<TrackConfig, 'pauseBetweenStepsMs'>): number {
  return cfg.pauseBetweenStepsMs >= 2500 ? 9000 : 6000;
}

/** The next level opens only after 2+ stars, only if it exists and is not open already. */
export function nextLevelToUnlock(
  currentLevel: number,
  stars: number,
  levelProgress: LevelProgress[],
  maxLevel = LEVELS.length,
): number | undefined {
  if (!unlocksNextLevel(stars)) return undefined;
  const next = currentLevel + 1;
  if (next > maxLevel) return undefined;
  return levelProgress.find((l) => l.level === next)?.unlocked ? undefined : next;
}

export function buildSummary(input: {
  sessionId: string;
  childId: string;
  best: Map<string, AttemptResult>; // best result per practised word
  stars: 0 | 1 | 2 | 3;
  masteredBefore: Set<string>;
  masteredAfter: string[];
  levelUnlocked?: number;
  calmTriggers: number;
  durationSec: number;
}): SessionSummary {
  const results = [...input.best.values()];
  return {
    sessionId: input.sessionId,
    childId: input.childId,
    wordsPracticed: results.length,
    correct: results.filter((r) => r === 'correct').length,
    close: results.filter((r) => r === 'close').length,
    starsEarned: input.stars,
    newlyMastered: input.masteredAfter.filter((id) => !input.masteredBefore.has(id)),
    levelUnlocked: input.levelUnlocked,
    calmTriggers: input.calmTriggers,
    durationSec: input.durationSec,
  };
}

export const MAX_REVIEW_WORDS = 2;

/**
 * This level's words plus up to 2 unmastered words from the level before. Without review the
 * child moves on as soon as a level opens, and a word could never be mastered in two sessions.
 */
export function pickSessionWords(
  levelWords: WordCard[],
  previousLevelWords: WordCard[],
  masteredIds: Set<string>,
  maxWords: number,
): WordCard[] {
  const review = previousLevelWords
    .filter((w) => !masteredIds.has(w.id) && !levelWords.some((l) => l.id === w.id))
    .slice(0, MAX_REVIEW_WORDS);
  const room = Math.max(0, maxWords - review.length);
  return [...levelWords.slice(0, room), ...review];
}
