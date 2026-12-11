import { newId } from '../ids';
import type { KV } from '../local/kv';
import { K } from '../local/keys';
import type { RemoteSink, SyncOp } from '../local/types';

/** Thrown by an executor when the server answered "no" (e.g. a constraint). Retrying rarely helps. */
export class PermanentSyncError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PermanentSyncError';
  }
}

export const MAX_PERMANENT_TRIES = 3;

export interface SyncEngine extends RemoteSink {
  /** Upload everything waiting, oldest first. Stops quietly if offline or on a network error. */
  flush(): Promise<void>;
  pending(): number;
  deadLetterCount(): number;
}

type StoredOp = SyncOp & { tries?: number };

/**
 * Offline queue. Changes are saved to the phone first, then uploaded here in order.
 * Uploads use upsert/delete so repeating one is always safe.
 */
export function createSyncEngine(opts: {
  kv: KV;
  execute: (op: SyncOp) => Promise<void>;
  isOnline: () => Promise<boolean>;
}): SyncEngine {
  const { kv, execute, isOnline } = opts;
  let running: Promise<void> | null = null;

  const load = () => kv.getJSON<StoredOp[]>(K.queue, []);
  const save = (q: StoredOp[]) => kv.setJSON(K.queue, q);

  async function drain() {
    if (!(await isOnline())) return;
    for (;;) {
      const queue = load();
      const op = queue[0];
      if (!op) return;
      try {
        await execute(op);
        save(load().filter((o) => o.id !== op.id));
      } catch (e) {
        if (e instanceof PermanentSyncError) {
          const tries = (op.tries ?? 0) + 1;
          if (tries >= MAX_PERMANENT_TRIES) {
            // Give up on this one change so it cannot block everything behind it.
            kv.setJSON(K.deadLetter, [...kv.getJSON<StoredOp[]>(K.deadLetter, []), op]);
            save(load().filter((o) => o.id !== op.id));
            continue;
          }
          save(load().map((o) => (o.id === op.id ? { ...o, tries } : o)));
        }
        return; // network trouble or a retry later: keep the queue as it is
      }
    }
  }

  return {
    enqueue(op) {
      save([...load(), { ...op, id: newId() }]);
      void this.flush();
    },
    flush() {
      if (!running) {
        running = drain().finally(() => {
          running = null;
        });
      }
      return running;
    },
    pending: () => load().length,
    deadLetterCount: () => kv.getJSON<StoredOp[]>(K.deadLetter, []).length,
  };
}
