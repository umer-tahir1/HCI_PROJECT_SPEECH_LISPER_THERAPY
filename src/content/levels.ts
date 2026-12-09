import type { LevelDef } from '../types';

// Starter seed: levels 1–2 only. Phase 2 builds all 10 levels.
export const LEVELS: LevelDef[] = [
  {
    level: 1,
    stage: 'seed',
    title: 'First Friends',
    wordIds: ['apple', 'banana', 'cat', 'dog', 'ball', 'car'],
    lispWordIds: ['sun', 'bus', 'sock'],
  },
  {
    level: 2,
    stage: 'seed',
    title: 'New Friends',
    wordIds: ['elephant', 'sun', 'bus', 'sock', 'star', 'zebra'],
    lispWordIds: ['zebra', 'star', 'mouth', 'sock', 'sun'],
  },
];
