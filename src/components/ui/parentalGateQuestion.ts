export interface GateQuestion {
  prompt: string;
  options: number[]; // 3 unique options
  answer: number;
}

/** A simple adult question (multiplication). `rand` is injectable for tests. */
export function makeGateQuestion(rand: () => number = Math.random): GateQuestion {
  const a = 6 + Math.floor(rand() * 4); // 6..9
  const b = 6 + Math.floor(rand() * 4); // 6..9
  const answer = a * b;
  const options = new Set<number>([answer]);
  let delta = 1;
  while (options.size < 3) {
    const wrong = answer + (options.size === 1 ? -delta : delta) * (1 + Math.floor(rand() * 3));
    if (wrong > 0 && wrong !== answer) options.add(wrong);
    delta += 1;
  }
  const list = [...options];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return { prompt: `${a} × ${b} = ?`, options: list, answer };
}
