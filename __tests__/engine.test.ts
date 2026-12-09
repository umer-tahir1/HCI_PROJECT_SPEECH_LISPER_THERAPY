import { TRACKS } from '../src/config/tracks';
import { decideNext, suggestDifficulty, adaptedTtsRate } from '../src/engine/adaptive';
import { evaluate, normalise, similarity } from '../src/engine/evaluator';
import {
  initialFrustration,
  isFrustrated,
  recordAttempt,
  recordTap,
  resetAfterCalm,
} from '../src/engine/frustration';
import {
  applyAttempt,
  currentLevel,
  starsForSession,
  unlocksNextLevel,
} from '../src/engine/mastery';
import { orderByInterests, planSession, scheduleIndex } from '../src/engine/sessionPlanner';
import { getLevelWords } from '../src/content';
import type { WordCard } from '../src/types';

describe('evaluator', () => {
  const lisp = TRACKS.lisp;
  const autism = TRACKS.autism;

  it('normalises text', () => {
    expect(normalise('  Hello,  World! ')).toBe('hello world');
  });
  it('similarity is 1 for identical and 0 for empty vs word', () => {
    expect(similarity('sun', 'sun')).toBe(1);
    expect(similarity('sun', '')).toBe(0);
  });
  it('no transcript is no_speech', () => {
    expect(evaluate('sun', [], lisp).result).toBe('no_speech');
    expect(evaluate('sun', ['  '], lisp).result).toBe('no_speech');
  });
  it('exact word is correct', () => {
    expect(evaluate('elephant', ['elephant'], lisp).result).toBe('correct');
  });
  it('word inside a sentence is correct', () => {
    expect(evaluate('elephant', ['the elephant'], lisp).result).toBe('correct');
  });
  it('detects s_as_th on the lisp track and does not count it correct', () => {
    const e = evaluate('sun', ['thun'], lisp);
    expect(e.detectedIssue).toBe('s_as_th');
    expect(e.result).not.toBe('correct');
  });
  it('counts the same lisp sound as correct on the autism track', () => {
    const e = evaluate('sun', ['thun'], autism);
    expect(e.result).toBe('correct');
    expect(e.detectedIssue).toBe('s_as_th');
  });
  it('detects z_as_th', () => {
    expect(evaluate('zebra', ['thebra'], lisp).detectedIssue).toBe('z_as_th');
  });
  it('detects s_as_sh', () => {
    expect(evaluate('sock', ['shock'], lisp).detectedIssue).toBe('s_as_sh');
  });
  it('detects th_as_f', () => {
    expect(evaluate('mouth', ['mouf'], lisp).detectedIssue).toBe('th_as_f');
  });
  it('detects th_as_s', () => {
    expect(evaluate('mouth', ['mouse'], lisp).detectedIssue).toBe('th_as_s');
  });
  it('a clearly different word is try_again with unclear', () => {
    const e = evaluate('elephant', ['banana'], lisp);
    expect(e.result).toBe('try_again');
    expect(e.detectedIssue).toBeDefined();
  });
  it('the lower autism threshold accepts a rougher attempt than the lisp track', () => {
    expect(evaluate('elephant', ['elefnt'], lisp).result).toBe('close');
    expect(evaluate('elephant', ['elefnt'], autism).result).toBe('correct');
  });
  it('shock for sock is close (not correct) on the lisp track', () => {
    expect(evaluate('sock', ['shock'], lisp).result).toBe('close');
  });
  it('very short answer for a long word is missing_syllable', () => {
    expect(evaluate('elephant', ['el'], lisp).detectedIssue).toBe('missing_syllable');
  });
});

describe('adaptive', () => {
  const base = { maxTries: 3, adaptiveEnabled: true };
  it('correct moves on', () => {
    expect(decideNext({ ...base, result: 'correct', attemptNo: 1 })).toBe('next');
  });
  it('miss retries with help, then moves on at max tries', () => {
    expect(decideNext({ ...base, result: 'try_again', attemptNo: 1 })).toBe('retry_with_help');
    expect(decideNext({ ...base, result: 'no_speech', attemptNo: 2 })).toBe('retry_with_help');
    expect(decideNext({ ...base, result: 'try_again', attemptNo: 3 })).toBe('next');
  });
  it('close retries without extra help', () => {
    expect(decideNext({ ...base, result: 'close', attemptNo: 1 })).toBe('retry');
  });
  it('adaptive off never gives extra help', () => {
    expect(decideNext({ ...base, adaptiveEnabled: false, result: 'try_again', attemptNo: 1 })).toBe(
      'retry',
    );
  });
  it('suggests difficulty from the last 5 attempts', () => {
    expect(suggestDifficulty(['correct', 'correct'])).toBe('same');
    expect(suggestDifficulty(['correct', 'correct', 'correct', 'correct', 'correct'])).toBe(
      'harder',
    );
    expect(suggestDifficulty(['try_again', 'no_speech', 'try_again', 'close', 'try_again'])).toBe(
      'easier',
    );
  });
  it('adapts the tts rate within 0.5–1.0', () => {
    expect(adaptedTtsRate(0.7, 'easier')).toBe(0.6);
    expect(adaptedTtsRate(0.55, 'easier')).toBe(0.5);
    expect(adaptedTtsRate(0.98, 'harder')).toBe(1);
  });
});

describe('frustration', () => {
  it('autism track triggers calm after two misses; lisp track needs four', () => {
    let s = initialFrustration();
    s = recordAttempt(s, 'try_again');
    s = recordAttempt(s, 'no_speech');
    expect(isFrustrated(s, TRACKS.autism.calmTriggerScore)).toBe(true);
    expect(isFrustrated(s, TRACKS.lisp.calmTriggerScore)).toBe(false);
    s = recordAttempt(s, 'try_again');
    s = recordAttempt(s, 'try_again');
    expect(isFrustrated(s, TRACKS.lisp.calmTriggerScore)).toBe(true);
  });
  it('a correct answer lowers the score, never below 0', () => {
    let s = recordAttempt(initialFrustration(), 'try_again');
    s = recordAttempt(s, 'correct');
    s = recordAttempt(s, 'correct');
    expect(s.score).toBe(0);
  });
  it('three fast taps add 2 points (one burst calms autism, lisp needs two); slow taps add none', () => {
    let s = initialFrustration();
    s = recordTap(s, 0);
    s = recordTap(s, 300);
    s = recordTap(s, 600);
    expect(s.score).toBe(2);
    expect(isFrustrated(s, TRACKS.autism.calmTriggerScore)).toBe(true);
    expect(isFrustrated(s, TRACKS.lisp.calmTriggerScore)).toBe(false);
    let slow = initialFrustration();
    for (const t of [0, 2000, 4000, 6000]) slow = recordTap(slow, t);
    expect(slow.score).toBe(0);
  });
  it('reset after calm clears the score and counts the trigger', () => {
    const s = resetAfterCalm(recordAttempt(initialFrustration(), 'try_again'));
    expect(s.score).toBe(0);
    expect(s.calmTriggers).toBe(1);
  });
});

describe('mastery', () => {
  const a = (result: 'correct' | 'close' | 'try_again' | 'no_speech') => ({
    childId: 'c',
    wordId: 'sun',
    result,
  });
  it('becomes mastered after correct answers in two different sessions', () => {
    let p = applyAttempt(undefined, a('correct'), true, 't1');
    expect(p.mastered).toBe(false);
    p = applyAttempt(p, a('correct'), false, 't1'); // same session again
    expect(p.correctSessions).toBe(1);
    expect(p.mastered).toBe(false);
    p = applyAttempt(p, a('correct'), true, 't2'); // next session
    expect(p.correctSessions).toBe(2);
    expect(p.mastered).toBe(true);
  });
  it('a miss resets the streak but close does not', () => {
    let p = applyAttempt(undefined, a('correct'), true, 't');
    p = applyAttempt(p, a('close'), false, 't');
    expect(p.streak).toBe(1);
    p = applyAttempt(p, a('try_again'), false, 't');
    expect(p.streak).toBe(0);
  });
  it('mastered stays mastered', () => {
    let p = applyAttempt(undefined, a('correct'), true, 't');
    p = applyAttempt(p, a('correct'), true, 't');
    p = applyAttempt(p, a('try_again'), false, 't');
    expect(p.mastered).toBe(true);
  });
  it('stars: finishing always earns at least one', () => {
    expect(starsForSession(0, 0, 0)).toBe(0);
    expect(starsForSession(0, 0, 5)).toBe(1);
    expect(starsForSession(3, 0, 5)).toBe(2);
    expect(starsForSession(4, 0, 5)).toBe(3);
    expect(starsForSession(2, 2, 5)).toBe(2);
  });
  it('2 stars unlock the next level', () => {
    expect(unlocksNextLevel(1)).toBe(false);
    expect(unlocksNextLevel(2)).toBe(true);
  });
  it('current level is the highest unlocked, default 1', () => {
    expect(currentLevel([])).toBe(1);
    expect(
      currentLevel([
        { childId: 'c', level: 1, stars: 3, unlocked: true, completed: true },
        { childId: 'c', level: 2, stars: 0, unlocked: true, completed: false },
        { childId: 'c', level: 3, stars: 0, unlocked: false, completed: false },
      ]),
    ).toBe(2);
  });
});

describe('sessionPlanner', () => {
  const mk = (id: string, category: WordCard['category'], syl: number): WordCard => ({
    id,
    word: id,
    syllables: Array.from({ length: syl }, (_, i) => `${id}${i}`),
    category,
    level: 1,
    targetSounds: [],
    image: 1,
  });
  const words = [
    mk('a', 'animals', 3),
    mk('b', 'fruits', 1),
    mk('c', 'toys', 2),
    mk('d', 'animals', 1),
    mk('e', 'toys', 1),
  ];

  it('puts favourite worlds first', () => {
    expect(orderByInterests(words, ['toys']).map((w) => w.id)).toEqual(['c', 'e', 'a', 'b', 'd']);
  });
  it('autism plans 5 words with a 2-word warm-up of the shortest words', () => {
    const plan = planSession(words, [], TRACKS.autism);
    expect(plan.warmup).toHaveLength(2);
    expect(plan.warmup.every((w) => w.syllables.length === 1)).toBe(true);
    expect(plan.warmup.length + plan.practice.length).toBe(5);
  });
  it('never repeats a word and caps to what exists', () => {
    const plan = planSession(words.slice(0, 3), [], TRACKS.lisp);
    const ids = [...plan.warmup, ...plan.practice].map((w) => w.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(3);
    expect(plan.practice.length).toBeGreaterThan(0);
  });
  it('handles an empty level', () => {
    const plan = planSession([], [], TRACKS.lisp);
    expect(plan.warmup).toEqual([]);
    expect(plan.practice).toEqual([]);
  });
  it('schedule is warmup → practice → break → reward', () => {
    expect(planSession(words, [], TRACKS.lisp).schedule).toEqual([
      'warmup',
      'practice',
      'break',
      'reward',
    ]);
    expect(scheduleIndex('break')).toBe(2);
  });
  it('works on real seed content for every track', () => {
    for (const track of ['lisp', 'autism', 'both', 'general'] as const) {
      const plan = planSession(getLevelWords(1, track), [], TRACKS[track]);
      expect(plan.warmup.length + plan.practice.length).toBeGreaterThan(0);
    }
  });
});
