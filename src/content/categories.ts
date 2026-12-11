import type { CategoryId } from '../types';
import { IMAGES } from './images';

// Starter seed. Phase 2 provides all 10 categories.
export const CATEGORIES: { id: CategoryId; label: string; image: number }[] = [
  { id: 'animals', label: 'Animals', image: IMAGES.elephant },
  { id: 'fruits', label: 'Fruits', image: IMAGES.apple },
  { id: 'vehicles', label: 'Vehicles', image: IMAGES.car },
  { id: 'nature', label: 'Nature', image: IMAGES.sun },
  { id: 'toys', label: 'Toys', image: IMAGES.ball },
];
