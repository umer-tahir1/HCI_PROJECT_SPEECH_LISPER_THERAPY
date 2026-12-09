import type { Attempt, Child, ChildSettings, LevelProgress, WordProgress } from '../../types';
import type { KV } from './kv';

/** One practice session as stored on the phone (and in the `sessions` table). */
export interface SessionRecord {
  id: string;
  childId: string;
  startedAt: string;
  endedAt?: string;
  wordsPracticed: number;
  correct: number;
  close: number;
  starsEarned: number;
  calmTriggers: number;
  durationSec: number;
}

export type SyncTable =
  'children' | 'child_settings' | 'sessions' | 'attempts' | 'word_progress' | 'level_progress';

export interface SyncOp {
  id: string;
  table: SyncTable;
  kind: 'upsert' | 'delete';
  rows?: Record<string, unknown>[]; // for upsert
  onConflict?: string; // for upsert
  match?: Record<string, string>; // for delete: column → value
}

/** Where repos send changes to be uploaded later (offline queue). */
export interface RemoteSink {
  enqueue(op: Omit<SyncOp, 'id'>): void;
}

/** Optional download of the latest server data. Returns null when offline or not allowed. */
export interface RemotePuller {
  pullChildren(userId: string): Promise<{ children: Child[]; settings: ChildSettings[] } | null>;
  pullChildData(childId: string): Promise<{
    wordProgress: WordProgress[];
    levelProgress: LevelProgress[];
    sessions: SessionRecord[];
    attempts: Attempt[];
  } | null>;
}

export interface RepoDeps {
  kv: KV;
  getUserId: () => Promise<string | null>;
  sink: RemoteSink;
  puller: RemotePuller;
  now: () => string; // ISO time; injectable so mock data can be back-dated
}

export const noopSink: RemoteSink = { enqueue: () => {} };
export const noopPuller: RemotePuller = {
  pullChildren: async () => null,
  pullChildData: async () => null,
};
