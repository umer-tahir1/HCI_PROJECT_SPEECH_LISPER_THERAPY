import { existsSync } from 'fs';
import { join } from 'path';
import { TRACKS } from '../src/config/tracks';
import { CATEGORIES, LEVELS, WORDS, getLevelWords, getWord } from '../src/content';
import type { CategoryId, Track } from '../src/types';

const TRACK_IDS: Track[] = ['lisp', 'autism', 'both', 'general'];
const ALL_CATEGORIES: CategoryId[] = [
  'animals',
  'fruits',
  'vegetables',
  'food',
  'vehicles',
  'body',
  'home',
  'clothes',
  'nature',
  'toys',
];
/** s, z or th, also spelled as soft c (rice, bicycle) or x (fox). */
const HAS_TARGET_SOUND = /s|z|th|c[eiy]|x/;

describe('content library', () => {
  it('has 12 levels, numbered 1-12, across seed / sprout / bloom', () => {
    expect(LEVELS.map((l) => l.level)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(LEVELS.slice(0, 3).every((l) => l.stage === 'seed')).toBe(true);
    expect(LEVELS.slice(3, 7).every((l) => l.stage === 'sprout')).toBe(true);
    expect(LEVELS.slice(7).every((l) => l.stage === 'bloom')).toBe(true);
    for (const l of LEVELS) expect(l.title.length).toBeGreaterThan(0);
  });

  it('every level word exists and has an image file', () => {
    for (const l of LEVELS) {
      for (const id of [...l.wordIds, ...l.lispWordIds]) {
        expect(getWord(id).image).toBeTruthy();
        expect(existsSync(join(__dirname, '..', 'assets', 'cards', `${id}.png`))).toBe(true);
      }
    }
  });

  it('every lispWordIds word has a target sound and contains s, z or th', () => {
    for (const l of LEVELS) {
      for (const id of l.lispWordIds) {
        const w = getWord(id);
        expect(w.targetSounds.length).toBeGreaterThan(0);
        expect(w.word).toMatch(HAS_TARGET_SOUND);
      }
    }
  });

  it('words without a target sound really have no s, z or th', () => {
    // 'sh' (fish, mushroom) is a different sound and is fine.
    for (const w of WORDS.filter((x) => x.targetSounds.length === 0)) {
      expect(w.word.replace(/sh/g, '')).not.toMatch(HAS_TARGET_SOUND);
    }
  });

  it('each level has enough words for a full session on every track', () => {
    for (const l of LEVELS) {
      for (const track of TRACK_IDS) {
        expect(getLevelWords(l.level, track).length).toBeGreaterThanOrEqual(
          TRACKS[track].wordsPerSession,
        );
      }
    }
  });

  it('a level lists each word once and only uses words of that level', () => {
    for (const l of LEVELS) {
      for (const ids of [l.wordIds, l.lispWordIds]) {
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) expect(getWord(id).level).toBe(l.level);
      }
    }
  });

  it('every word is used by a level', () => {
    const used = new Set(LEVELS.flatMap((l) => [...l.wordIds, ...l.lispWordIds]));
    for (const w of WORDS) expect(used.has(w.id)).toBe(true);
  });

  it('word ids are unique and syllables spell the word', () => {
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
    for (const w of WORDS) {
      expect(w.syllables.join('')).toBe(w.word.replace(/\s/g, ''));
    }
  });

  it('easy words come first: level 1-3 words are short', () => {
    for (const w of WORDS.filter((x) => x.level <= 3)) {
      expect(w.syllables.length).toBeLessThanOrEqual(2);
    }
  });

  it('has all 10 categories, each with an image and at least 5 words', () => {
    expect(CATEGORIES.map((c) => c.id).sort()).toEqual([...ALL_CATEGORIES].sort());
    for (const c of CATEGORIES) {
      expect(c.image).toBeTruthy();
      expect(WORDS.filter((w) => w.category === c.id).length).toBeGreaterThanOrEqual(5);
    }
  });

  it('covers all three target sounds', () => {
    for (const s of ['s', 'z', 'th'] as const) {
      expect(WORDS.filter((w) => w.targetSounds.includes(s)).length).toBeGreaterThanOrEqual(8);
    }
  });

  it('getLevelWords picks the lisp list for lisp/both and the plain list otherwise', () => {
    expect(getLevelWords(1, 'lisp').map((w) => w.id)).toEqual(LEVELS[0].lispWordIds);
    expect(getLevelWords(1, 'both').map((w) => w.id)).toEqual(LEVELS[0].lispWordIds);
    expect(getLevelWords(1, 'autism').map((w) => w.id)).toEqual(LEVELS[0].wordIds);
    expect(getLevelWords(1, 'general').map((w) => w.id)).toEqual(LEVELS[0].wordIds);
    expect(getLevelWords(13, 'lisp')).toEqual([]);
  });

  it('getWord throws for unknown ids', () => {
    expect(() => getWord('nope')).toThrow();
  });
});
