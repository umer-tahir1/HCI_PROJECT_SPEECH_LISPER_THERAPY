import { makeGateQuestion } from '../src/components/ui/parentalGateQuestion';

describe('makeGateQuestion', () => {
  it('always gives 3 unique positive options that include the answer', () => {
    for (let i = 0; i < 200; i++) {
      const q = makeGateQuestion();
      expect(q.options).toHaveLength(3);
      expect(new Set(q.options).size).toBe(3);
      expect(q.options).toContain(q.answer);
      expect(q.options.every((n) => n > 0)).toBe(true);
    }
  });
  it('is deterministic with a fixed random source', () => {
    expect(makeGateQuestion(() => 0.5)).toEqual(makeGateQuestion(() => 0.5));
  });
});
