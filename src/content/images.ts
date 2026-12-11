// Seed card images: Microsoft Fluent Emoji 3D (MIT license).
// Phase 2 replaces these with the full library from scripts/fetch-cards.mjs.
export const IMAGES = {
  apple: require('../../assets/cards/apple.png'),
  banana: require('../../assets/cards/banana.png'),
  cat: require('../../assets/cards/cat.png'),
  dog: require('../../assets/cards/dog.png'),
  ball: require('../../assets/cards/ball.png'),
  car: require('../../assets/cards/car.png'),
  sun: require('../../assets/cards/sun.png'),
  bus: require('../../assets/cards/bus.png'),
  sock: require('../../assets/cards/sock.png'),
  zebra: require('../../assets/cards/zebra.png'),
  star: require('../../assets/cards/star.png'),
  elephant: require('../../assets/cards/elephant.png'),
  mouth: require('../../assets/cards/mouth.png'),
} as const satisfies Record<string, number>;

export type ImageId = keyof typeof IMAGES;
