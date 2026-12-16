// Pictures for the child's world: Microsoft Fluent Emoji 3D (MIT license), downloaded by
// scripts/fetch-cards.mjs into assets/rewards/.
export const CHILD_IMAGES = {
  star: require('../../../assets/rewards/star.png'),
  locked: require('../../../assets/rewards/locked.png'),
  sparkles: require('../../../assets/rewards/sparkles.png'),
  trophy: require('../../../assets/rewards/trophy.png'),
  gift: require('../../../assets/rewards/gift.png'),
  party: require('../../../assets/rewards/party.png'),
  bubbles: require('../../../assets/rewards/bubbles.png'),
  wave: require('../../../assets/rewards/wave.png'),
  mic: require('../../../assets/rewards/mic.png'),
  tea: require('../../../assets/rewards/tea.png'),
} as const satisfies Record<string, number>;

/** Sprout growth pictures, stage 0 (seedling) to 5 (in full bloom). */
export const SPROUT_IMAGES: readonly number[] = [
  require('../../../assets/rewards/sprout0.png'),
  require('../../../assets/rewards/sprout1.png'),
  require('../../../assets/rewards/sprout2.png'),
  require('../../../assets/rewards/sprout3.png'),
  require('../../../assets/rewards/sprout4.png'),
  require('../../../assets/rewards/sprout5.png'),
];
