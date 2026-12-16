/**
 * The animal friends a child can be. Pictures: Microsoft Fluent Emoji 3D (MIT), downloaded by
 * scripts/fetch-cards.mjs into assets/avatars/. The emoji is kept for plain-text places.
 */
const AVATARS: Record<string, { emoji: string; image: number }> = {
  fox: { emoji: '🦊', image: require('../../../assets/avatars/fox.png') },
  panda: { emoji: '🐼', image: require('../../../assets/avatars/panda.png') },
  owl: { emoji: '🦉', image: require('../../../assets/avatars/owl.png') },
  bunny: { emoji: '🐰', image: require('../../../assets/avatars/bunny.png') },
  cat: { emoji: '🐱', image: require('../../../assets/avatars/cat.png') },
  dog: { emoji: '🐶', image: require('../../../assets/avatars/dog.png') },
  bear: { emoji: '🐻', image: require('../../../assets/avatars/bear.png') },
  lion: { emoji: '🦁', image: require('../../../assets/avatars/lion.png') },
  frog: { emoji: '🐸', image: require('../../../assets/avatars/frog.png') },
  koala: { emoji: '🐨', image: require('../../../assets/avatars/koala.png') },
};

export const AVATAR_IDS = Object.keys(AVATARS);

export function avatarEmoji(id: string | undefined): string {
  return (id && AVATARS[id]?.emoji) || '🙂';
}

/** The avatar picture; unknown ids fall back to the fox. */
export function avatarImage(id: string | undefined): number {
  return (id && AVATARS[id]?.image) || AVATARS.fox.image;
}
