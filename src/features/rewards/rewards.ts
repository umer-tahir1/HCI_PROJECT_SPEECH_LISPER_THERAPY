import { currentLevel, starsForSession, unlocksNextLevel } from '../../engine/mastery';
import type {
  CategoryId,
  LevelDef,
  LevelProgress,
  SessionSummary,
  WordCard,
  WordProgress,
} from '../../types';

// Re-exported so every reward rule can be found in one place.
export { currentLevel, starsForSession, unlocksNextLevel };

export type SproutStage = 0 | 1 | 2 | 3 | 4 | 5;

/** Mastered words needed for each Sprout stage (stage 0 = a seedling from the start). */
export const SPROUT_THRESHOLDS = [0, 3, 8, 15, 25, 40] as const;

/** How big the child's Sprout is: it grows with every word the child masters. */
export function sproutStage(masteredWords: number): SproutStage {
  let stage = 0;
  SPROUT_THRESHOLDS.forEach((need, i) => {
    if (masteredWords >= need) stage = i;
  });
  return stage as SproutStage;
}

/** How many more mastered words until the Sprout grows again (0 at full bloom). */
export function wordsToNextStage(masteredWords: number): number {
  const next = SPROUT_THRESHOLDS.find((need) => need > masteredWords);
  return next === undefined ? 0 : next - masteredWords;
}

export function masteredIds(progress: WordProgress[]): Set<string> {
  return new Set(progress.filter((p) => p.mastered).map((p) => p.wordId));
}

/**
 * The state of every level for the map. Missing rows are locked, except level 1, which is
 * always open (a new child starts there).
 */
export function levelStates(levels: LevelDef[], progress: LevelProgress[]): LevelProgress[] {
  const childId = progress[0]?.childId ?? '';
  return levels.map((l) => {
    const saved = progress.find((p) => p.level === l.level);
    return (
      saved ?? { childId, level: l.level, stars: 0, unlocked: l.level === 1, completed: false }
    );
  });
}

/** All stars earned on the level map (best result per level). */
export function totalStars(progress: LevelProgress[]): number {
  return progress.reduce((sum, p) => sum + p.stars, 0);
}

export interface StickerPage {
  category: CategoryId;
  label: string;
  image: number;
  stickers: { card: WordCard; unlocked: boolean }[];
  won: number;
}

/**
 * The sticker book: one page per category, won stickers first. Only words the child can
 * meet on their track are shown, so the book never fills with words they never practise.
 */
export function stickerBook(
  categories: { id: CategoryId; label: string; image: number }[],
  words: WordCard[],
  mastered: Set<string>,
): StickerPage[] {
  return categories
    .map((c) => {
      const inCat = words.filter((w) => w.category === c.id);
      const stickers = [
        ...inCat.filter((w) => mastered.has(w.id)),
        ...inCat.filter((w) => !mastered.has(w.id)),
      ].map((card) => ({ card, unlocked: mastered.has(card.id) }));
      return {
        category: c.id,
        label: c.label,
        image: c.image,
        stickers,
        won: stickers.filter((s) => s.unlocked).length,
      };
    })
    .filter((p) => p.stickers.length > 0);
}

/** Every word a child on this track can practise (level by level). */
export function wordsForTrack(
  levels: LevelDef[],
  useLispWords: boolean,
  getWord: (id: string) => WordCard,
): WordCard[] {
  const ids = levels.flatMap((l) => (useLispWords ? l.lispWordIds : l.wordIds));
  return [...new Set(ids)].map(getWord);
}

export interface RewardView {
  stars: 0 | 1 | 2 | 3;
  title: string;
  /** Said out loud, so children who cannot read yet hear it. */
  spoken: string;
  newStickers: WordCard[];
  sproutBefore: SproutStage;
  sproutAfter: SproutStage;
  sproutGrew: boolean;
  levelUnlocked?: number;
}

/** Always kind, whatever the result (HCI rule 4). */
export function praiseFor(stars: number): string {
  if (stars >= 3) return 'Amazing talking!';
  if (stars === 2) return 'Great job!';
  return 'Well done for trying!';
}

/**
 * Everything the Reward screen shows. `masteredNow` is the number of words mastered after
 * the session (the summary's new stickers are included in it).
 */
export function rewardView(
  summary: SessionSummary,
  masteredNow: number,
  getWord: (id: string) => WordCard,
): RewardView {
  const stars = Math.max(0, Math.min(3, summary.starsEarned)) as 0 | 1 | 2 | 3;
  const newStickers = summary.newlyMastered.map(getWord);
  const sproutAfter = sproutStage(masteredNow);
  const sproutBefore = sproutStage(Math.max(0, masteredNow - newStickers.length));
  const title = praiseFor(stars);
  const parts = [`${title} You got ${stars} ${stars === 1 ? 'star' : 'stars'}.`];
  if (newStickers.length === 1) parts.push(`You won a new sticker: ${newStickers[0].word}!`);
  if (newStickers.length > 1) parts.push(`You won ${newStickers.length} new stickers!`);
  if (sproutAfter > sproutBefore) parts.push('Look, your Sprout grew!');
  if (summary.levelUnlocked) parts.push(`Level ${summary.levelUnlocked} is open!`);
  return {
    stars,
    title,
    spoken: parts.join(' '),
    newStickers,
    sproutBefore,
    sproutAfter,
    sproutGrew: sproutAfter > sproutBefore,
    levelUnlocked: summary.levelUnlocked,
  };
}
