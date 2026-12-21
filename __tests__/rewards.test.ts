import { CATEGORIES, LEVELS, WORDS, getWord } from '../src/content';
import {
  levelStates,
  masteredIds,
  praiseFor,
  rewardView,
  sproutStage,
  starsForSession,
  stickerBook,
  totalStars,
  unlocksNextLevel,
  wordsForTrack,
  wordsToNextStage,
} from '../src/features/rewards/rewards';
import type { LevelProgress, SessionSummary, WordProgress } from '../src/types';

const CHILD = 'child-1';

const wp = (wordId: string, mastered: boolean): WordProgress => ({
  childId: CHILD,
  wordId,
  attempts: 4,
  successes: 3,
  streak: 2,
  correctSessions: 2,
  mastered,
  lastSeen: '2026-12-11T10:00:00.000Z',
});

const summary = (over: Partial<SessionSummary> = {}): SessionSummary => ({
  sessionId: 's1',
  childId: CHILD,
  wordsPracticed: 8,
  correct: 6,
  close: 1,
  starsEarned: 3,
  newlyMastered: [],
  calmTriggers: 0,
  durationSec: 300,
  ...over,
});

describe('stars', () => {
  it('finishing always earns at least one star; great sessions earn three', () => {
    expect(starsForSession(0, 0, 8)).toBe(1);
    expect(starsForSession(4, 0, 8)).toBe(2);
    expect(starsForSession(7, 1, 8)).toBe(3);
    expect(starsForSession(0, 0, 0)).toBe(0);
  });
  it('2 or more stars opens the next level', () => {
    expect(unlocksNextLevel(1)).toBe(false);
    expect(unlocksNextLevel(2)).toBe(true);
  });
  it('praise is always kind', () => {
    for (const s of [0, 1, 2, 3]) {
      expect(praiseFor(s)).not.toMatch(/wrong|fail|bad|no\b/i);
      expect(praiseFor(s).length).toBeGreaterThan(0);
    }
  });
});

describe('Sprout growth', () => {
  it('grows through stages 0-5 as words are mastered', () => {
    expect(sproutStage(0)).toBe(0);
    expect(sproutStage(2)).toBe(0);
    expect(sproutStage(3)).toBe(1);
    expect(sproutStage(8)).toBe(2);
    expect(sproutStage(15)).toBe(3);
    expect(sproutStage(25)).toBe(4);
    expect(sproutStage(40)).toBe(5);
    expect(sproutStage(500)).toBe(5);
  });
  it('never shrinks when more words are mastered', () => {
    for (let n = 1; n < 60; n++) expect(sproutStage(n)).toBeGreaterThanOrEqual(sproutStage(n - 1));
  });
  it('says how many words until the next stage', () => {
    expect(wordsToNextStage(0)).toBe(3);
    expect(wordsToNextStage(7)).toBe(1);
    expect(wordsToNextStage(40)).toBe(0);
  });
  it('full bloom is reachable on every track', () => {
    expect(wordsForTrack(LEVELS, true, getWord).length).toBeGreaterThanOrEqual(40);
    expect(wordsForTrack(LEVELS, false, getWord).length).toBeGreaterThanOrEqual(40);
  });
});

describe('stickers', () => {
  it('mastered words become stickers, shown first on their category page', () => {
    const mastered = masteredIds([wp('sun', true), wp('bus', false), wp('house', true)]);
    expect([...mastered].sort()).toEqual(['house', 'sun']);
    const pages = stickerBook(CATEGORIES, WORDS, mastered);
    const nature = pages.find((p) => p.category === 'nature')!;
    expect(nature.stickers[0]).toEqual({ card: getWord('sun'), unlocked: true });
    expect(nature.won).toBe(1);
    expect(pages.find((p) => p.category === 'vehicles')!.won).toBe(0);
  });
  it('the book only shows words of the child track, each once', () => {
    const lispWords = wordsForTrack(LEVELS, true, getWord);
    const pages = stickerBook(CATEGORIES, lispWords, new Set());
    const shown = pages.flatMap((p) => p.stickers.map((s) => s.card.id));
    expect(new Set(shown).size).toBe(shown.length);
    expect(shown.every((id) => getWord(id).targetSounds.length > 0)).toBe(true);
    expect(pages.every((p) => p.stickers.length > 0)).toBe(true);
  });
});

describe('level map', () => {
  it('fills in missing levels as locked, with level 1 open', () => {
    const states = levelStates(LEVELS, []);
    expect(states).toHaveLength(LEVELS.length);
    expect(states[0].unlocked).toBe(true);
    expect(states.slice(1).every((s) => !s.unlocked)).toBe(true);
  });
  it('keeps saved progress and counts the stars', () => {
    const saved: LevelProgress[] = [
      { childId: CHILD, level: 1, stars: 3, unlocked: true, completed: true },
      { childId: CHILD, level: 2, stars: 2, unlocked: true, completed: true },
      { childId: CHILD, level: 3, stars: 0, unlocked: true, completed: false },
    ];
    const states = levelStates(LEVELS, saved);
    expect(states.slice(0, 3)).toEqual(saved);
    expect(states[3].unlocked).toBe(false);
    expect(totalStars(states)).toBe(5);
  });
});

describe('reward screen', () => {
  it('shows new stickers, Sprout growth and the unlocked level, and says it all', () => {
    const v = rewardView(
      summary({ newlyMastered: ['sun', 'bus'], levelUnlocked: 2 }),
      3, // 3 mastered now, 1 before -> Sprout grows from stage 0 to 1
      getWord,
    );
    expect(v.stars).toBe(3);
    expect(v.newStickers.map((w) => w.id)).toEqual(['sun', 'bus']);
    expect(v.sproutBefore).toBe(0);
    expect(v.sproutAfter).toBe(1);
    expect(v.sproutGrew).toBe(true);
    expect(v.levelUnlocked).toBe(2);
    expect(v.spoken).toContain('2 new stickers');
    expect(v.spoken).toContain('Sprout grew');
    expect(v.spoken).toContain('Level 2 is open');
  });
  it('a quiet session still gets kind words and no growth', () => {
    const v = rewardView(summary({ starsEarned: 1, correct: 0 }), 0, getWord);
    expect(v.stars).toBe(1);
    expect(v.sproutGrew).toBe(false);
    expect(v.newStickers).toEqual([]);
    expect(v.spoken).toBe('Well done for trying! You got 1 star.');
  });
});
