import type { TrackConfig } from '../config/tracks';
import type { CategoryId, ScheduleStep, WordCard } from '../types';

/** The fixed order every session follows, shown by the Visual Schedule. */
export const SCHEDULE: ScheduleStep[] = ['warmup', 'practice', 'break', 'reward'];

export interface SessionPlan {
  warmup: WordCard[];
  practice: WordCard[];
  schedule: ScheduleStep[];
}

/** Words in the child's favourite worlds come first. Order inside each group is kept. */
export function orderByInterests(words: WordCard[], interests: CategoryId[]): WordCard[] {
  const liked = words.filter((w) => interests.includes(w.category));
  const rest = words.filter((w) => !interests.includes(w.category));
  return [...liked, ...rest];
}

/**
 * warmup → practice → break → reward.
 * Warm-up uses the shortest words (easy start). Never repeats a word; if the level has
 * fewer words than the track wants, the session is simply shorter.
 */
export function planSession(
  levelWords: WordCard[],
  interests: CategoryId[],
  cfg: Pick<TrackConfig, 'wordsPerSession' | 'warmupWords'>,
): SessionPlan {
  const chosen = orderByInterests(levelWords, interests).slice(0, cfg.wordsPerSession);
  const warmupCount = Math.min(cfg.warmupWords, Math.max(0, chosen.length - 1));
  const byLength = [...chosen].sort((a, b) => a.syllables.length - b.syllables.length);
  const warmup = byLength.slice(0, warmupCount);
  const practice = chosen.filter((w) => !warmup.includes(w));
  return { warmup, practice, schedule: SCHEDULE };
}

export function scheduleIndex(step: ScheduleStep): number {
  return SCHEDULE.indexOf(step);
}
