import {
  gameDeck,
  GAMES,
  GAME_LEVELS,
  recordWin,
  resetGames,
  wins,
} from '../src/features/games/games';
it('provides longer rounds for each game and track, using target sounds for lisp practice', () => {
  for (const { id } of GAMES)
    for (const level of GAME_LEVELS) {
      for (const track of ['lisp', 'both', 'autism', 'general'] as const) {
        const cards = gameDeck(id, level, track);
        expect(new Set(cards.map((card) => card.id)).size).toBe(level + 2);
        if (track === 'lisp' || track === 'both')
          expect(cards.every((card) => card.targetSounds.length)).toBe(true);
      }
    }
});

it('unlocks levels in order, isolates children and games, and clears wins on reset', () => {
  recordWin('ali', 'swing', 2);
  expect(wins('ali', 'swing')).toBe(0);
  recordWin('ali', 'swing', 1);
  recordWin('ali', 'swing', 1);
  recordWin('ali', 'swing', 2);
  recordWin('zara', 'swing', 1);
  expect(wins('ali', 'swing')).toBe(2);
  expect(wins('ali', 'train')).toBe(0);
  resetGames('ali');
  expect(wins('ali', 'swing')).toBe(0);
  expect(wins('zara', 'swing')).toBe(1);
});
