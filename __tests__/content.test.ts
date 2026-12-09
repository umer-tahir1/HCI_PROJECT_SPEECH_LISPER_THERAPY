import { LEVELS, WORDS, getLevelWords, getWord } from '../src/content';

describe('starter content', () => {
  it('every level word exists and has an image', () => {
    for (const l of LEVELS) {
      for (const id of [...l.wordIds, ...l.lispWordIds]) {
        expect(getWord(id).image).toBeTruthy();
      }
    }
  });
  it('every lispWordIds word has a target sound', () => {
    for (const l of LEVELS) {
      for (const id of l.lispWordIds) expect(getWord(id).targetSounds.length).toBeGreaterThan(0);
    }
  });
  it('word ids are unique', () => {
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
  });
  it('getLevelWords picks the lisp list for lisp/both and the plain list otherwise', () => {
    expect(getLevelWords(1, 'lisp').map((w) => w.id)).toEqual(LEVELS[0].lispWordIds);
    expect(getLevelWords(1, 'both').map((w) => w.id)).toEqual(LEVELS[0].lispWordIds);
    expect(getLevelWords(1, 'autism').map((w) => w.id)).toEqual(LEVELS[0].wordIds);
    expect(getLevelWords(1, 'general').map((w) => w.id)).toEqual(LEVELS[0].wordIds);
  });
  it('getWord throws for unknown ids', () => {
    expect(() => getWord('nope')).toThrow();
  });
});
