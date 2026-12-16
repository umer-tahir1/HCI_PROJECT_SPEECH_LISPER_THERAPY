import type { CategoryId } from '../types';
import { IMAGES } from './images';

/** The 10 word worlds. The parent picks favourites in onboarding; they come first in sessions. */
export const CATEGORIES: { id: CategoryId; label: string; image: number }[] = [
  { id: 'animals', label: 'Animals', image: IMAGES.elephant },
  { id: 'fruits', label: 'Fruits', image: IMAGES.apple },
  { id: 'vegetables', label: 'Vegetables', image: IMAGES.carrot },
  { id: 'food', label: 'Food', image: IMAGES.pizza },
  { id: 'vehicles', label: 'Vehicles', image: IMAGES.car },
  { id: 'body', label: 'Body', image: IMAGES.hand },
  { id: 'home', label: 'Home', image: IMAGES.house },
  { id: 'clothes', label: 'Clothes', image: IMAGES.dress },
  { id: 'nature', label: 'Nature', image: IMAGES.sun },
  { id: 'toys', label: 'Toys', image: IMAGES.teddy },
];
