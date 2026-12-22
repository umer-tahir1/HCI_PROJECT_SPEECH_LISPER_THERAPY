export interface GateQuestion {
  prompt: string;
  answer: number;
}

/** A simple adult question (multiplication). `rand` is injectable for tests. */
export function makeGateQuestion(rand: () => number = Math.random): GateQuestion {
  const a = 6 + Math.floor(rand() * 4); // 6..9
  const b = 6 + Math.floor(rand() * 4); // 6..9
  return { prompt: `${a} × ${b} = ?`, answer: a * b };
}

/** True only when the typed text is exactly the answer. */
export function isRightAnswer(typed: string, answer: number): boolean {
  return /^\d+$/.test(typed.trim()) && Number(typed) === answer;
}
