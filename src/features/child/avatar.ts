/**
 * Avatar id -> emoji. A stand-in until Phase 3 adds the animal avatar pictures
 * (assets/avatars/); then only this file needs to change.
 */
const AVATARS: Record<string, string> = {
  fox: '🦊',
  panda: '🐼',
  owl: '🦉',
  bunny: '🐰',
  cat: '🐱',
  dog: '🐶',
  bear: '🐻',
  lion: '🦁',
  frog: '🐸',
  koala: '🐨',
};

export const AVATAR_IDS = Object.keys(AVATARS);

export function avatarEmoji(id: string | undefined): string {
  return (id && AVATARS[id]) || '🙂';
}
