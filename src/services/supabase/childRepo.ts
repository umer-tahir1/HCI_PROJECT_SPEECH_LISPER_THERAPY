import { resetGames } from '../../features/games/games';
import type { Child, ChildRepo, ChildSettings } from '../../types';
import { newId } from '../ids';
import { K } from '../local/keys';
import type { RepoDeps } from '../local/types';
import { childToRow, settingsToRow } from './mappers';

const PULL_EVERY_MS = 60_000;

/**
 * Local-first: reads and writes hit the phone first. Every change is also queued and
 * uploaded when the internet is available.
 */
export function createChildRepo(deps: RepoDeps): ChildRepo {
  const { kv, sink, puller, now } = deps;
  // The latest download per parent. Every list() waits for it, so none returns too early.
  const pulls = new Map<string, { at: number; done: Promise<void> }>();

  async function requireUser(): Promise<string> {
    const userId = await deps.getUserId();
    if (!userId) throw new Error('Please sign in first.');
    return userId;
  }

  async function pull(userId: string): Promise<void> {
    const remote = await puller.pullChildren(userId).catch(() => null);
    if (!remote) return;
    kv.setJSON(K.children(userId), remote.children);
    for (const s of remote.settings) kv.setJSON(K.settings(s.childId), s);
  }

  return {
    async list() {
      const userId = await requireUser();
      let latest = pulls.get(userId);
      if (!latest || Date.now() - latest.at > PULL_EVERY_MS) {
        latest = { at: Date.now(), done: pull(userId) };
        pulls.set(userId, latest);
      }
      await latest.done;
      return kv.getJSON<Child[]>(K.children(userId), []);
    },

    async create(input, settings) {
      const userId = await requireUser();
      const child: Child = { ...input, id: newId(), parentId: userId, createdAt: now() };
      const full: ChildSettings = { ...settings, childId: child.id };
      kv.setJSON(K.children(userId), [...kv.getJSON<Child[]>(K.children(userId), []), child]);
      kv.setJSON(K.settings(child.id), full);
      // Child first, then settings (settings has a foreign key to the child).
      sink.enqueue({
        table: 'children',
        kind: 'upsert',
        rows: [childToRow(child)],
        onConflict: 'id',
      });
      sink.enqueue({
        table: 'child_settings',
        kind: 'upsert',
        rows: [settingsToRow(full)],
        onConflict: 'child_id',
      });
      return child;
    },

    async update(id, patch) {
      const userId = await requireUser();
      const all = kv.getJSON<Child[]>(K.children(userId), []);
      const cur = all.find((c) => c.id === id);
      if (!cur) throw new Error('Child not found.');
      // id, parent and creation time never change.
      const next: Child = {
        ...cur,
        ...patch,
        id: cur.id,
        parentId: cur.parentId,
        createdAt: cur.createdAt,
      };
      kv.setJSON(
        K.children(userId),
        all.map((c) => (c.id === id ? next : c)),
      );
      sink.enqueue({
        table: 'children',
        kind: 'upsert',
        rows: [childToRow(next)],
        onConflict: 'id',
      });
      return next;
    },

    async remove(id) {
      const userId = await requireUser();
      kv.setJSON(
        K.children(userId),
        kv.getJSON<Child[]>(K.children(userId), []).filter((c) => c.id !== id),
      );
      for (const key of [K.settings, K.sessions, K.attempts, K.wordProgress, K.levelProgress]) {
        kv.remove(key(id));
      }

      resetGames(id);
      // The server removes settings, sessions, attempts and progress through ON DELETE CASCADE.
      sink.enqueue({ table: 'children', kind: 'delete', match: { id } });
    },
  };
}
