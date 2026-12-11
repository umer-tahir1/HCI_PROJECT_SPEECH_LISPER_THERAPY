import type { SupabaseClient } from '@supabase/supabase-js';
import type { RemotePuller, SyncOp } from '../local/types';
import { PermanentSyncError } from '../sync/queue';
import {
  rowToAttempt,
  rowToChild,
  rowToLevelProgress,
  rowToSession,
  rowToSettings,
  rowToWordProgress,
} from './mappers';

type Row = Record<string, unknown>;

/** An answer from the server (it has a `code`) is permanent; anything else is a network problem. */
function asSyncError(error: { message: string; code?: string }): Error {
  return error.code
    ? new PermanentSyncError(`${error.code}: ${error.message}`)
    : new Error(error.message);
}

export function createSupabaseExecutor(client: SupabaseClient): (op: SyncOp) => Promise<void> {
  return async (op) => {
    try {
      if (op.kind === 'upsert') {
        const { error } = await client
          .from(op.table)
          .upsert(op.rows ?? [], { onConflict: op.onConflict });
        if (error) throw asSyncError(error);
        return;
      }
      let q = client.from(op.table).delete();
      for (const [col, val] of Object.entries(op.match ?? {})) q = q.eq(col, val);
      const { error } = await q;
      if (error) throw asSyncError(error);
    } catch (e) {
      if (e instanceof PermanentSyncError) throw e;
      throw e instanceof Error ? e : new Error('network');
    }
  };
}

export function createSupabasePuller(
  client: SupabaseClient,
  gate: { pending: () => number; isOnline: () => Promise<boolean> },
): RemotePuller {
  // Never overwrite local data while changes are still waiting to upload.
  const allowed = async () => gate.pending() === 0 && (await gate.isOnline());

  async function select(table: string, col: string, id: string, extra?: (q: any) => any) {
    let q = client.from(table).select('*').eq(col, id);
    if (extra) q = extra(q);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []) as Row[];
  }

  return {
    async pullChildren(userId) {
      if (!(await allowed())) return null;
      const children = (await select('children', 'parent_id', userId)).map(rowToChild);
      const settings: ReturnType<typeof rowToSettings>[] = [];
      for (const c of children) {
        const rows = await select('child_settings', 'child_id', c.id);
        if (rows[0]) settings.push(rowToSettings(rows[0]));
      }
      return { children, settings };
    },

    async pullChildData(childId) {
      if (!(await allowed())) return null;
      const [words, levels, sessions, attempts] = await Promise.all([
        select('word_progress', 'child_id', childId),
        select('level_progress', 'child_id', childId),
        select('sessions', 'child_id', childId),
        select('attempts', 'child_id', childId, (q) =>
          q.order('created_at', { ascending: false }).limit(500),
        ),
      ]);
      return {
        wordProgress: words.map(rowToWordProgress),
        levelProgress: levels.map(rowToLevelProgress),
        sessions: sessions.map(rowToSession),
        attempts: attempts.map(rowToAttempt).reverse(),
      };
    },
  };
}
