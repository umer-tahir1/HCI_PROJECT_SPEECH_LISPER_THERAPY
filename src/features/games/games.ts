import { getLevelWords } from '../../content';
import type { Track } from '../../types';
import { createMmkvKV } from '../../services/local/kv';

export const GAMES = [
  {
    id: 'swing',
    name: 'Monkey Swing',
    icon: '🐒',
    goal: 'Say each word to swing to the bananas.',
    win: 'The monkey reached the bananas!',
  },
  {
    id: 'train',
    name: 'Word Train',
    icon: '🚂',
    goal: 'Say each word to load its picture onto your train.',
    win: 'Your train is packed and ready!',
  },
  {
    id: 'treasure',
    name: 'Treasure Hunt',
    icon: '🗺️',
    goal: 'Find the picture, then say its name to collect it.',
    win: 'You found all the treasures!',
  },
] as const;
export type Game = (typeof GAMES)[number];
export const GAME_LEVELS = [1, 2, 3, 4] as const;
const packs = { swing: [1, 4, 7, 11], train: [2, 5, 8, 12], treasure: [3, 6, 9, 10] };

export function gameDeck(game: Game['id'], level: number, track: Track) {
  const pool = getLevelWords(packs[game][level - 1], track);
  return pool.slice(0, level + 2);
}

let store: ReturnType<typeof createMmkvKV> | undefined;
function progressStore() {
  return (store ??= createMmkvKV('soundsprout-games'));
}
export function wins(child: string, game: Game['id']) {
  return progressStore().getJSON<number>(child + ':' + game, 0);
}
export function recordWin(child: string, game: Game['id'], level: number) {
  if (level === wins(child, game) + 1 && level <= GAME_LEVELS.length)
    progressStore().setJSON(child + ':' + game, level);
}
export function resetGames(child: string) {
  for (const game of GAMES) progressStore().remove(child + ':' + game.id);
}
