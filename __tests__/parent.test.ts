import {
  chartMax,
  chartSections,
  dayLabel,
  headline,
  minutes,
  minutesBars,
  percent,
  practisedSounds,
  seconds,
} from '../src/features/parent/format';
import { DISCLAIMER } from '../src/features/parent/strings';
import type { ChildStats } from '../src/types';

const stats = (over: Partial<ChildStats> = {}): ChildStats => ({
  accuracyBySound: { s: 0.6, z: 0, th: 0 },
  accuracyOverall: 0.6,
  avgResponseMs: 2100,
  wordsMastered: 3,
  currentLevel: 2,
  minutesThisWeek: 30,
  dailyMinutes: [],
  calmTriggers: 1,
  sessionsCount: 5,
  ...over,
});

describe('parent dashboard formatting', () => {
  it('formats percentages, seconds and minutes for parents', () => {
    expect(percent(0.734)).toBe('73%');
    expect(percent(1.4)).toBe('100%');
    expect(seconds(2340)).toBe('2.3 s');
    expect(seconds(0)).toBe('-');
    expect(minutes(0)).toBe('0');
    expect(minutes(0.4)).toBe('<1');
    expect(minutes(29.6)).toBe('30');
  });

  it('labels days by the local date', () => {
    expect(dayLabel('2026-12-11')).toBe('Fri');
    expect(dayLabel('2026-12-13')).toBe('Sun');
    expect(minutesBars([{ date: '2026-12-11', minutes: 6.04 }])).toEqual([
      { value: 6, label: 'Fri' },
    ]);
  });

  it('picks a tidy chart scale with whole-number steps', () => {
    expect(chartMax([0, 0])).toBe(5);
    expect(chartMax([6, 2])).toBe(10);
    expect(chartMax([44])).toBe(45);
    expect(chartMax([95])).toBe(120);
    for (const max of [5, 10, 15, 20, 30, 45, 60, 90, 120]) {
      expect(Number.isInteger(max / chartSections(max))).toBe(true);
    }
  });

  it('tells "not practised yet" apart from a real 0%', () => {
    const soundsOf = (id: string) =>
      (({ sun: ['s'], zebra: ['z'], tooth: ['th'] })[id] as ('s' | 'z' | 'th')[] | undefined) ?? [];
    const set = practisedSounds(
      [
        { wordId: 'sun', attempts: 3 },
        { wordId: 'zebra', attempts: 0 },
      ],
      soundsOf,
    );
    expect([...set]).toEqual(['s']);
  });

  it('writes a calm headline, also before any practice', () => {
    expect(headline(stats())).toBe('5 sessions so far, 30 minutes this week.');
    expect(headline(stats({ sessionsCount: 1, minutesThisWeek: 1 }))).toBe(
      '1 session so far, 1 minute this week.',
    );
    expect(headline(stats({ sessionsCount: 0 }))).toMatch(/No practice yet/);
  });

  it('shows the required disclaimer (HCI rule 11)', () => {
    expect(DISCLAIMER).toBe(
      'SoundSprout is a practice helper, not a medical tool. Please work with a speech-language pathologist for therapy.',
    );
  });
});
