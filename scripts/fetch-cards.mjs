#!/usr/bin/env node
/**
 * Downloads the word-card pictures into assets/cards/ and the reward / schedule pictures
 * into assets/rewards/ (256 x 256 PNG).
 *
 * Source: Microsoft Fluent Emoji, 3D style (MIT license):
 * https://github.com/microsoft/fluentui-emoji
 *
 * Usage:  node scripts/fetch-cards.mjs          (downloads only missing cards)
 *         node scripts/fetch-cards.mjs --force  (downloads every card again)
 *
 * The images are committed to git, so you only need this when you add a word:
 * add `id: 'Fluent emoji name'` below, run the script, then add the word to
 * src/content/words.ts and src/content/images.ts.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { Buffer } from 'node:buffer';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets';
const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');

/** card id (file name) -> Fluent emoji folder name */
export const CARDS = {
  chestnut: 'Chestnut',
  pretzel: 'Pretzel',
  icecube: 'Ice',
  softserve: 'Soft ice cream',
  salt: 'Salt',
  chopsticks: 'Chopsticks',
  sweetpotato: 'Roasted sweet potato',
  custard: 'Custard',
  waffle: 'Waffle',
  melon: 'Melon',
  compass: 'Compass',
  suitcase: 'Luggage',
  satellite: 'Satellite',
  taxi: 'Taxi',
  ski: 'Skis',
  skate: 'Ice skate',
  spaceship: 'Rocket',
  sail: 'Sailboat',
  canoe: 'Canoe',
  tram: 'Tram',

  accordion: 'Accordion',
  ambulance: 'Ambulance',
  apple: 'Red apple',
  avocado: 'Avocado',
  ball: 'Soccer ball',
  balloon: 'Balloon',
  banana: 'Banana',
  basketball: 'Basketball',
  bath: 'Bathtub',
  bear: 'Bear',
  bed: 'Bed',
  bicycle: 'Bicycle',
  birthday: 'Birthday cake',
  blueberries: 'Blueberries',
  boat: 'Canoe',
  brain: 'Brain',
  broccoli: 'Broccoli',
  bus: 'Bus',
  butterfly: 'Butterfly',
  cactus: 'Cactus',
  car: 'Automobile',
  carrot: 'Carrot',
  cat: 'Cat',
  caterpillar: 'Bug',
  cheese: 'Cheese wedge',
  cherries: 'Cherries',
  chicken: 'Chicken',
  coat: 'Coat',
  cookie: 'Cookie',
  corn: 'Ear of corn',
  cow: 'Cow',
  crocodile: 'Crocodile',
  cucumber: 'Cucumber',
  cup: 'Teacup without handle',
  dice: 'Game die',
  dinosaur: 'Sauropod',
  dog: 'Dog',
  dolphin: 'Dolphin',
  door: 'Door',
  dress: 'Dress',
  drum: 'Drum',
  duck: 'Duck',
  ear: 'Ear',
  earth: 'Globe showing europe-africa',
  egg: 'Egg',
  elephant: 'Elephant',
  elevator: 'Elevator',
  eyes: 'Eyes',
  feather: 'Feather',
  fish: 'Fish',
  flamingo: 'Flamingo',
  foot: 'Foot',
  fox: 'Fox',
  fries: 'French fries',
  frog: 'Frog',
  giraffe: 'Giraffe',
  glasses: 'Glasses',
  gloves: 'Gloves',
  grapes: 'Grapes',
  guitar: 'Guitar',
  hamburger: 'Hamburger',
  hand: 'Hand with fingers splayed',
  hat: 'Top hat',
  helicopter: 'Helicopter',
  hippo: 'Hippopotamus',
  horse: 'Horse',
  house: 'House',
  icecream: 'Soft ice cream',
  jeans: 'Jeans',
  juice: 'Beverage box',
  kangaroo: 'Kangaroo',
  key: 'Key',
  kite: 'Kite',
  ladybug: 'Lady beetle',
  lemon: 'Lemon',
  lollipop: 'Lollipop',
  microscope: 'Microscope',
  milk: 'Glass of milk',
  monkey: 'Monkey',
  moon: 'Crescent moon',
  mosquito: 'Mosquito',
  motorcycle: 'Motorcycle',
  mouse: 'Mouse',
  mouth: 'Mouth',
  mushroom: 'Mushroom',
  nose: 'Nose',
  octopus: 'Octopus',
  onion: 'Onion',
  orangutan: 'Orangutan',
  pancakes: 'Pancakes',
  peas: 'Pea pod',
  penguin: 'Penguin',
  pig: 'Pig',
  pineapple: 'Pineapple',
  pizza: 'Pizza',
  potato: 'Potato',
  puzzle: 'Puzzle piece',
  rabbit: 'Rabbit',
  rainbow: 'Rainbow',
  rhino: 'Rhinoceros',
  rice: 'Cooked rice',
  robot: 'Robot',
  rocket: 'Rocket',
  rose: 'Rose',
  sailboat: 'Sailboat',
  salad: 'Green salad',
  sandwich: 'Sandwich',
  saxophone: 'Saxophone',
  scarf: 'Scarf',
  scissors: 'Scissors',
  scooter: 'Kick scooter',
  seal: 'Seal',
  seashell: 'Spiral shell',
  skateboard: 'Skateboard',
  sled: 'Sled',
  sloth: 'Sloth',
  snail: 'Snail',
  snake: 'Snake',
  snowman: 'Snowman',
  soap: 'Soap',
  sock: 'Socks',
  sofa: 'Couch and lamp',
  soup: 'Pot of food',
  spaghetti: 'Spaghetti',
  spider: 'Spider',
  sponge: 'Sponge',
  spoon: 'Spoon',
  star: 'Star',
  stethoscope: 'Stethoscope',
  strawberry: 'Strawberry',
  sun: 'Sun',
  sunflower: 'Sunflower',
  sunglasses: 'Sunglasses',
  sushi: 'Sushi',
  swan: 'Swan',
  teddy: 'Teddy bear',
  telescope: 'Telescope',
  thermometer: 'Thermometer',
  thread: 'Thread',
  thumb: 'Thumbs up',
  thunder: 'Cloud with lightning',
  tiger: 'Tiger',
  tomato: 'Tomato',
  tooth: 'Tooth',
  toothbrush: 'Toothbrush',
  tractor: 'Tractor',
  tree: 'Deciduous tree',
  turtle: 'Turtle',
  umbrella: 'Umbrella',
  unicorn: 'Unicorn',
  watermelon: 'Watermelon',
  zebra: 'Zebra',
};

/** Pictures for the child's world (rewards, Sprout growth, schedule, level map). */
export const EXTRAS = {
  star: 'Glowing star',
  locked: 'Locked',
  sparkles: 'Sparkles',
  trophy: 'Trophy',
  gift: 'Wrapped gift',
  party: 'Party popper',
  bubbles: 'Bubbles',
  wave: 'Waving hand',
  mic: 'Microphone',
  tea: 'Teacup without handle',
  // Sprout growth, stage 0 -> 5
  sprout0: 'Seedling',
  sprout1: 'Herb',
  sprout2: 'Potted plant',
  sprout3: 'Tulip',
  sprout4: 'Sunflower',
  sprout5: 'Blossom',
  // Mascot mood badges and mouth-guide faces (Phase 3)
  thought: 'Thought balloon',
  zzz: 'Zzz',
  heart: 'Blue heart',
  teeth: 'Beaming face with smiling eyes',
  tongue: 'Face with tongue',
  bee: 'Honeybee',
  snake: 'Snake',
};

/** Animal friends the parent picks in onboarding (ids match Child.avatar). */
export const AVATARS = {
  fox: 'Fox',
  panda: 'Panda',
  owl: 'Owl',
  bunny: 'Rabbit face',
  cat: 'Cat face',
  dog: 'Dog face',
  bear: 'Bear',
  lion: 'Lion',
  frog: 'Frog',
  koala: 'Koala',
};

/** People and body-part emoji have skin tones; we use the Default (neutral yellow) one. */
function candidates(name) {
  const folder = encodeURIComponent(name);
  const file = name.toLowerCase().replace(/\s+/g, '_');
  return [
    `${BASE}/${folder}/3D/${file}_3d.png`,
    `${BASE}/${folder}/Default/3D/${file}_3d_default.png`,
  ];
}

async function download(out, id, name) {
  for (const url of candidates(name)) {
    const res = await fetch(url);
    if (res.ok) {
      writeFileSync(join(out, `${id}.png`), Buffer.from(await res.arrayBuffer()));
      return true;
    }
  }
  return false;
}

async function fetchAll(folder, manifest, force) {
  const out = join(ASSETS, folder);
  mkdirSync(out, { recursive: true });
  const todo = Object.entries(manifest).filter(
    ([id]) => force || !existsSync(join(out, `${id}.png`)),
  );
  const failed = [];
  let done = 0;
  // A few at a time, to be polite to GitHub.
  for (let i = 0; i < todo.length; i += 6) {
    await Promise.all(
      todo.slice(i, i + 6).map(async ([id, name]) => {
        if (await download(out, id, name)) done += 1;
        else failed.push(`${id} (${name})`);
      }),
    );
  }
  console.log(
    `fetch-cards ${folder}: ${done} downloaded, ${Object.keys(manifest).length - todo.length} already there.`,
  );
  return failed;
}

async function main() {
  const force = process.argv.includes('--force');
  const failed = [
    ...(await fetchAll('cards', CARDS, force)),
    ...(await fetchAll('rewards', EXTRAS, force)),
    ...(await fetchAll('avatars', AVATARS, force)),
  ];
  if (failed.length) {
    console.error(`fetch-cards: could not download: ${failed.join(', ')}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
