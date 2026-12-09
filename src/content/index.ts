import { TRACKS } from '../config/tracks';
import type { Track, WordCard } from '../types';
import { LEVELS } from './levels';
import { WORDS } from './words';

export { WORDS } from './words';
export { LEVELS } from './levels';
export { CATEGORIES } from './categories';

const BY_ID = new Map<string, WordCard>(WORDS.map((w) => [w.id, w]));

export function getWord(id: string): WordCard {
  const w = BY_ID.get(id);
  if (!w) throw new Error(`Unknown word id: ${id}`);
  return w;
}

/** Words for a level. 'lisp' and 'both' use the lisp word list (s / z / th words). */
export function getLevelWords(level: number, track: Track): WordCard[] {
  const def = LEVELS.find((l) => l.level === level);
  if (!def) return [];
  const ids = TRACKS[track].useLispWords ? def.lispWordIds : def.wordIds;
  return ids.map(getWord);
}
