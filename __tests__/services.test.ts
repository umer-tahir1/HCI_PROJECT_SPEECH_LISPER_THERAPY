import { friendlyAuthError } from '../src/services/supabase/auth';
import { createMemoryKV } from '../src/services/local/kv';
import { noopPuller, type RepoDeps, type SyncOp } from '../src/services/local/types';
import { createMockServices, MOCK_CHILDREN } from '../src/services/mocks';
import { defaultSettingsForTrack } from '../src/services/defaultSettings';
import {
  attemptToRow,
  childToRow,
  levelProgressToRow,
  rowToAttempt,
  rowToChild,
  rowToLevelProgress,
  rowToSession,
  rowToSettings,
  rowToWordProgress,
  sessionToRow,
  settingsToRow,
  wordProgressToRow,
} from '../src/services/supabase/mappers';
import { createChildRepo } from '../src/services/supabase/childRepo';
import { createProgressRepo } from '../src/services/supabase/progressRepo';
import { createSettingsRepo } from '../src/services/supabase/settingsRepo';
import { createSyncEngine, PermanentSyncError } from '../src/services/sync/queue';
import { computeStats } from '../src/services/statsCalc';
import type { Child } from '../src/types';

function makeDeps(userId: string | null = 'user-1') {
  const ops: Omit<SyncOp, 'id'>[] = [];
  const deps: RepoDeps = {
    kv: createMemoryKV(),
    getUserId: async () => userId,
    sink: { enqueue: (op) => void ops.push(op) },
    puller: noopPuller,
    now: () => '2026-12-10T10:00:00.000Z',
  };
  return { deps, ops };
}

const newChild = (over: Partial<Child> = {}): Omit<Child, 'id' | 'parentId' | 'createdAt'> => ({
  name: 'Ali',
  avatar: 'fox',
  ageBand: '1-5',
  track: 'autism',
  interests: ['animals'],
  ...over,
});

describe('childRepo (local-first)', () => {
  it('creates a child on the phone first and queues child then settings', async () => {
    const { deps, ops } = makeDeps();
    const repo = createChildRepo(deps);
    const child = await repo.create(newChild(), defaultSettingsForTrack('autism'));
    expect(child.parentId).toBe('user-1');
    expect(await repo.list()).toEqual([child]);
    expect(ops.map((o) => o.table)).toEqual(['children', 'child_settings']);
  });
  it('update keeps id, parent and createdAt', async () => {
    const { deps } = makeDeps();
    const repo = createChildRepo(deps);
    const c = await repo.create(newChild(), defaultSettingsForTrack('autism'));
    const u = await repo.update(c.id, {
      name: 'Ali B',
      id: 'hacked',
      parentId: 'x',
    } as Partial<Child>);
    expect(u.name).toBe('Ali B');
    expect(u.id).toBe(c.id);
    expect(u.parentId).toBe('user-1');
  });
  it('remove deletes local data and queues a server delete', async () => {
    const { deps, ops } = makeDeps();
    const repo = createChildRepo(deps);
    const c = await repo.create(newChild(), defaultSettingsForTrack('autism'));
    await repo.remove(c.id);
    expect(await repo.list()).toEqual([]);
    expect(ops[ops.length - 1]).toMatchObject({
      table: 'children',
      kind: 'delete',
      match: { id: c.id },
    });
  });
  describe('on a new phone', () => {
    const saved = (parentId: string): Child => ({
      ...newChild(),
      id: `child-of-${parentId}`,
      parentId,
      createdAt: '2026-12-01T00:00:00.000Z',
    });
    function newPhone() {
      const { deps } = makeDeps();
      let user = 'user-1';
      const pullChildren = jest.fn(async (id: string) => {
        await new Promise((r) => setTimeout(r, 10)); // the download takes a moment
        return { children: [saved(id)], settings: [] };
      });
      const repo = createChildRepo({
        ...deps,
        getUserId: async () => user,
        puller: { ...noopPuller, pullChildren },
      });
      return { repo, pullChildren, signInAs: (id: string) => (user = id) };
    }

    it('every list() waits for the download that is already running', async () => {
      const { repo, pullChildren } = newPhone();
      const [first, second] = await Promise.all([repo.list(), repo.list()]);
      expect(first).toEqual([saved('user-1')]);
      expect(second).toEqual([saved('user-1')]);
      expect(pullChildren).toHaveBeenCalledTimes(1);
    });
    it('a second parent gets their own download straight away', async () => {
      const { repo, signInAs } = newPhone();
      await repo.list();
      signInAs('user-2');
      expect(await repo.list()).toEqual([saved('user-2')]);
    });
  });
  it('asks the parent to sign in when nobody is signed in', async () => {
    const { deps } = makeDeps(null);
    await expect(createChildRepo(deps).list()).rejects.toThrow(/sign in/i);
  });
});

describe('settingsRepo', () => {
  it('falls back to the child track defaults, then saves updates', async () => {
    const { deps, ops } = makeDeps();
    const children = createChildRepo(deps);
    const c = await children.create(newChild({ track: 'lisp' }), defaultSettingsForTrack('lisp'));
    deps.kv.remove(`settings:${c.id}`);
    const repo = createSettingsRepo(deps);
    expect((await repo.get(c.id)).ttsRate).toBe(0.85);
    const next = await repo.update(c.id, { ttsRate: 0.6, parentAssistMode: true });
    expect(next.ttsRate).toBe(0.6);
    expect((await repo.get(c.id)).parentAssistMode).toBe(true);
    expect(ops[ops.length - 1].table).toBe('child_settings');
  });
});

describe('progressRepo', () => {
  async function setup() {
    const { deps, ops } = makeDeps();
    const children = createChildRepo(deps);
    const child = await children.create(newChild(), defaultSettingsForTrack('autism'));
    return { progress: createProgressRepo(deps), child, ops, deps };
  }
  const attempt = (
    sessionId: string,
    childId: string,
    result: 'correct' | 'close' | 'try_again' | 'no_speech',
  ) => ({
    sessionId,
    childId,
    wordId: 'sun',
    result,
    similarity: 0.9,
    responseMs: 1200,
    attemptNo: 1,
  });

  it('a new child starts with level 1 unlocked', async () => {
    const { progress, child } = await setup();
    expect(await progress.getLevelProgress(child.id)).toEqual([
      { childId: child.id, level: 1, stars: 0, unlocked: true, completed: false },
    ]);
  });
  it('logs attempts and masters a word after correct answers in two sessions', async () => {
    const { progress, child } = await setup();
    const s1 = await progress.startSession(child.id);
    await progress.logAttempt(attempt(s1, child.id, 'correct'));
    expect((await progress.getWordProgress(child.id))[0].mastered).toBe(false);
    const s2 = await progress.startSession(child.id);
    await progress.logAttempt(attempt(s2, child.id, 'correct'));
    const wp = (await progress.getWordProgress(child.id))[0];
    expect(wp.correctSessions).toBe(2);
    expect(wp.mastered).toBe(true);
  });
  it('queues session, attempt and word progress for upload', async () => {
    const { progress, child, ops } = await setup();
    const before = ops.length;
    const s = await progress.startSession(child.id);
    await progress.logAttempt(attempt(s, child.id, 'correct'));
    expect(ops.slice(before).map((o) => o.table)).toEqual([
      'sessions',
      'attempts',
      'word_progress',
    ]);
  });
  it('queued rows contain no audio or transcript fields', async () => {
    const { progress, child, ops } = await setup();
    const s = await progress.startSession(child.id);
    await progress.logAttempt(attempt(s, child.id, 'close'));
    const keys = ops.flatMap((o) => (o.rows ?? []).flatMap((r) => Object.keys(r)));
    expect(keys.some((k) => /audio|transcript|recording/i.test(k))).toBe(false);
  });
  it('endSession saves stars to the current level and unlocks the next', async () => {
    const { progress, child } = await setup();
    const s = await progress.startSession(child.id);
    await progress.endSession({
      sessionId: s,
      childId: child.id,
      wordsPracticed: 5,
      correct: 4,
      close: 0,
      starsEarned: 3,
      newlyMastered: [],
      levelUnlocked: 2,
      calmTriggers: 1,
      durationSec: 300,
    });
    const levels = await progress.getLevelProgress(child.id);
    expect(levels.find((l) => l.level === 1)).toMatchObject({ stars: 3, completed: true });
    expect(levels.find((l) => l.level === 2)).toMatchObject({ unlocked: true, stars: 0 });
    const stats = await progress.getStats(child.id);
    expect(stats.currentLevel).toBe(2);
    expect(stats.sessionsCount).toBe(1);
    expect(stats.calmTriggers).toBe(1);
  });
  it('stars never go down', async () => {
    const { progress, child } = await setup();
    for (const stars of [3, 1] as const) {
      const s = await progress.startSession(child.id);
      await progress.endSession({
        sessionId: s,
        childId: child.id,
        wordsPracticed: 5,
        correct: 1,
        close: 0,
        starsEarned: stars,
        newlyMastered: [],
        calmTriggers: 0,
        durationSec: 60,
      });
    }
    expect((await progress.getLevelProgress(child.id))[0].stars).toBe(3);
  });
  it('resetChild clears progress and queues server deletes', async () => {
    const { progress, child, ops } = await setup();
    const s = await progress.startSession(child.id);
    await progress.logAttempt(attempt(s, child.id, 'correct'));
    await progress.resetChild(child.id);
    expect(await progress.getWordProgress(child.id)).toEqual([]);
    expect((await progress.getStats(child.id)).accuracyOverall).toBe(0);
    const deletes = ops.filter((o) => o.kind === 'delete' && o.match?.child_id === child.id);
    expect(deletes.map((d) => d.table).sort()).toEqual([
      'attempts',
      'level_progress',
      'sessions',
      'word_progress',
    ]);
  });
});

describe('statsCalc', () => {
  it('computes accuracy per sound and 7 days of minutes', () => {
    const today = new Date(2026, 11, 10, 12, 0, 0);
    const base = {
      childId: 'c',
      sessionId: 's',
      similarity: 1,
      responseMs: 1000,
      attemptNo: 1,
      createdAt: '',
    };
    const stats = computeStats({
      attempts: [
        { ...base, id: '1', wordId: 'sun', result: 'correct' },
        { ...base, id: '2', wordId: 'sun', result: 'try_again' },
        { ...base, id: '3', wordId: 'zebra', result: 'correct' },
      ],
      sessions: [
        {
          id: 's',
          childId: 'c',
          startedAt: '',
          endedAt: today.toISOString(),
          wordsPracticed: 3,
          correct: 2,
          close: 0,
          starsEarned: 2,
          calmTriggers: 0,
          durationSec: 600,
        },
      ],
      wordProgress: [],
      levelProgress: [],
      soundsOf: (w) => (w === 'sun' ? ['s'] : w === 'zebra' ? ['z'] : []),
      today,
    });
    expect(stats.accuracyBySound).toEqual({ s: 0.5, z: 1, th: 0 });
    expect(stats.dailyMinutes).toHaveLength(7);
    expect(stats.dailyMinutes[6].minutes).toBe(10);
    expect(stats.minutesThisWeek).toBe(10);
  });
});

describe('sync queue', () => {
  const op = (n: number): Omit<SyncOp, 'id'> => ({
    table: 'sessions',
    kind: 'upsert',
    rows: [{ n }],
  });

  it('keeps changes while offline and uploads them in order when back online', async () => {
    const kv = createMemoryKV();
    let online = false;
    const sent: number[] = [];
    const sync = createSyncEngine({
      kv,
      isOnline: async () => online,
      execute: async (o) => void sent.push((o.rows?.[0] as { n: number }).n),
    });
    sync.enqueue(op(1));
    sync.enqueue(op(2));
    await sync.flush();
    expect(sync.pending()).toBe(2);
    expect(sent).toEqual([]);
    online = true;
    await sync.flush();
    expect(sent).toEqual([1, 2]);
    expect(sync.pending()).toBe(0);
  });
  it('survives an app restart because the queue is stored on the phone', async () => {
    const kv = createMemoryKV();
    const first = createSyncEngine({ kv, isOnline: async () => false, execute: async () => {} });
    first.enqueue(op(7));
    const second = createSyncEngine({ kv, isOnline: async () => true, execute: async () => {} });
    expect(second.pending()).toBe(1);
    await second.flush();
    expect(second.pending()).toBe(0);
  });
  it('stops on a network error and keeps the queue', async () => {
    const kv = createMemoryKV();
    let fail = true;
    const sync = createSyncEngine({
      kv,
      isOnline: async () => true,
      execute: async () => {
        if (fail) throw new Error('Network request failed');
      },
    });
    sync.enqueue(op(1));
    await sync.flush();
    expect(sync.pending()).toBe(1);
    fail = false;
    await sync.flush();
    expect(sync.pending()).toBe(0);
  });
  it('moves a change the server keeps refusing aside so it cannot block the rest', async () => {
    const kv = createMemoryKV();
    const sent: number[] = [];
    const sync = createSyncEngine({
      kv,
      isOnline: async () => true,
      execute: async (o) => {
        const n = (o.rows?.[0] as { n: number }).n;
        if (n === 1) throw new PermanentSyncError('23503: foreign key');
        sent.push(n);
      },
    });
    sync.enqueue(op(1));
    sync.enqueue(op(2));
    for (let i = 0; i < 5; i++) await sync.flush();
    expect(sent).toEqual([2]);
    expect(sync.pending()).toBe(0);
    expect(sync.deadLetterCount()).toBe(1);
  });
});

describe('mappers', () => {
  it('round-trips every table', () => {
    const child: Child = {
      id: 'c',
      parentId: 'p',
      name: 'Ali',
      avatar: 'fox',
      ageBand: '1-5',
      track: 'autism',
      interests: ['animals'],
      createdAt: 't',
    };
    expect(rowToChild(childToRow(child))).toEqual(child);
    const settings = { childId: 'c', ...defaultSettingsForTrack('both') };
    expect(rowToSettings(settingsToRow(settings))).toEqual(settings);
    const session = {
      id: 's',
      childId: 'c',
      startedAt: 'a',
      endedAt: 'b',
      wordsPracticed: 5,
      correct: 3,
      close: 1,
      starsEarned: 2,
      calmTriggers: 0,
      durationSec: 300,
    };
    expect(rowToSession(sessionToRow(session))).toEqual(session);
    const attempt = {
      id: 'a',
      sessionId: 's',
      childId: 'c',
      wordId: 'sun',
      result: 'close' as const,
      similarity: 0.5,
      detectedIssue: 's_as_th' as const,
      responseMs: 900,
      attemptNo: 2,
      createdAt: 't',
    };
    expect(rowToAttempt(attemptToRow(attempt))).toEqual(attempt);
    const wp = {
      childId: 'c',
      wordId: 'sun',
      attempts: 3,
      successes: 2,
      streak: 1,
      correctSessions: 1,
      mastered: false,
      lastSeen: 't',
    };
    expect(rowToWordProgress(wordProgressToRow(wp))).toEqual(wp);
    const lp = { childId: 'c', level: 2, stars: 2 as const, unlocked: true, completed: false };
    expect(rowToLevelProgress(levelProgressToRow(lp))).toEqual(lp);
  });
});

describe('auth messages', () => {
  it('turns server messages into kind wording', () => {
    expect(friendlyAuthError('Invalid login credentials')).toMatch(/did not match/);
    expect(friendlyAuthError('User already registered')).toMatch(/already has an account/);
    expect(friendlyAuthError('weird thing')).toMatch(/Please try again/);
  });
});

describe('mock services', () => {
  it('has a signed-in parent and one child per track', async () => {
    const s = createMockServices();
    expect(await s.auth.getUserId()).toBeTruthy();
    const kids = await s.children.list();
    expect(kids.map((c) => c.track).sort()).toEqual(['autism', 'both', 'general', 'lisp']);
    expect(kids).toHaveLength(MOCK_CHILDREN.length);
  });
  it('settings follow each track default', async () => {
    const s = createMockServices();
    const kids = await s.children.list();
    const ali = kids.find((c) => c.track === 'autism')!;
    const mia = kids.find((c) => c.track === 'lisp')!;
    expect((await s.settings.get(ali.id)).visualIntensity).toBe('soft');
    expect((await s.settings.get(mia.id)).visualIntensity).toBe('bright');
  });
  it('has back-dated history for the dashboard', async () => {
    const s = createMockServices();
    const mia = (await s.children.list()).find((c) => c.track === 'lisp')!;
    const stats = await s.progress.getStats(mia.id);
    expect(stats.sessionsCount).toBe(5);
    expect(stats.dailyMinutes).toHaveLength(7);
    expect(stats.minutesThisWeek).toBeGreaterThan(0);
    expect(stats.currentLevel).toBeGreaterThanOrEqual(1);
  });
  it('mock auth: signing out then in works', async () => {
    const s = createMockServices();
    const seen: (string | null)[] = [];
    s.auth.onAuthChange((id) => seen.push(id));
    await s.auth.signOut();
    expect(await s.auth.getUserId()).toBeNull();
    await s.auth.signIn('a@b.c', 'pw');
    expect(seen).toHaveLength(2);
  });
  it('scripted stt plays correct, then lisp-like, then silence', async () => {
    const s = createMockServices();
    s.sttControl.setScript(['correct', 'lisp', 'silent']);
    expect((await s.stt.listen({ targetWord: 'sun' })).transcripts).toEqual(['sun']);
    expect((await s.stt.listen({ targetWord: 'sun' })).transcripts).toEqual(['thun']);
    expect((await s.stt.listen({ targetWord: 'sun' })).transcripts).toEqual([]);
  });
});
