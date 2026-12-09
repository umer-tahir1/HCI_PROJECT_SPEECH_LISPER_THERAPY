import type { AgeBand } from '../types';

export const spacing = (n: number): number => n * 4;

export const radius = { sm: 8, md: 16, lg: 28, pill: 999 } as const;

/** Touch target sizes in dp. Ages 1–5 get the bigger target (Fitts's Law). */
export function touchForAgeBand(ageBand: AgeBand): { min: number; child: number } {
  return { min: 64, child: ageBand === '1-5' ? 88 : 64 };
}

export function motionFor(
  animationLevel: 'full' | 'reduced' | 'none',
  osReduceMotion: boolean,
): { enabled: boolean; reduced: boolean } {
  return {
    enabled: animationLevel !== 'none' && !osReduceMotion,
    reduced: animationLevel === 'reduced' || osReduceMotion,
  };
}
