import type { Child } from '../../types';

export const MOCK_USER_ID = '00000000-0000-4000-8000-000000000001';
export const MOCK_PARENT_NAME = 'Mock Parent';

/** One child per track so Phase 2 can work without onboarding. */
export const MOCK_CHILDREN: Child[] = [
  {
    id: '00000000-0000-4000-8000-0000000000a1',
    parentId: MOCK_USER_ID,
    name: 'Ali',
    avatar: 'fox',
    ageBand: '1-5',
    track: 'autism',
    interests: ['animals', 'vehicles'],
    createdAt: '2026-11-01T09:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-0000000000a2',
    parentId: MOCK_USER_ID,
    name: 'Mia',
    avatar: 'panda',
    ageBand: '6-10',
    track: 'lisp',
    interests: ['nature', 'toys'],
    createdAt: '2026-11-01T09:05:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-0000000000a3',
    parentId: MOCK_USER_ID,
    name: 'Sam',
    avatar: 'owl',
    ageBand: '1-5',
    track: 'both',
    interests: ['vehicles', 'nature'],
    createdAt: '2026-11-01T09:10:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-0000000000a4',
    parentId: MOCK_USER_ID,
    name: 'Noor',
    avatar: 'bunny',
    ageBand: '6-10',
    track: 'general',
    interests: ['fruits', 'toys'],
    createdAt: '2026-11-01T09:15:00.000Z',
  },
];
