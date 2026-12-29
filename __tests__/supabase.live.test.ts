/**
 * One-off check against a REAL Supabase project (Phase 1 "Done when": sign up, create child,
 * log an attempt, RLS on). Skipped in normal `npx jest` runs.
 *
 * Run it with:
 *   SUPABASE_LIVE_URL=https://xxx.supabase.co SUPABASE_LIVE_ANON_KEY=... npx jest supabase.live
 *
 * It needs the migration applied and "Confirm email" turned off in Auth settings
 * (or SUPABASE_LIVE_EMAIL / SUPABASE_LIVE_PASSWORD of an already confirmed user).
 */
import * as http from 'node:http';
import * as https from 'node:https';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { defaultSettingsForTrack } from '../src/services/defaultSettings';
import { createMemoryKV } from '../src/services/local/kv';
import { createAuthService } from '../src/services/supabase/auth';
import { createChildRepo } from '../src/services/supabase/childRepo';
import { createProgressRepo } from '../src/services/supabase/progressRepo';
import { createSupabaseExecutor, createSupabasePuller } from '../src/services/supabase/remote';
import { createSyncEngine } from '../src/services/sync/queue';

const LIVE_URL = process.env.SUPABASE_LIVE_URL;
const KEY = process.env.SUPABASE_LIVE_ANON_KEY;
const live = LIVE_URL && KEY ? describe : describe.skip;

jest.setTimeout(60_000);

/**
 * The React Native test environment replaces `fetch` with a stand-in that cannot reach the
 * internet, so this test gives Supabase a small real fetch built on Node's `https`.
 */
const nodeFetch: typeof fetch = (input, init) =>
  new Promise((resolve, reject) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const headers: Record<string, string> = {};
    const h = init?.headers;
    if (h && typeof (h as Headers).forEach === 'function') {
      (h as Headers).forEach((v, k) => (headers[k] = v));
    } else if (Array.isArray(h)) h.forEach(([k, v]) => (headers[k] = v));
    else if (h) Object.assign(headers, h);
    const transport = url.startsWith('http://') ? http : https;
    const req = transport.request(url, { method: init?.method ?? 'GET', headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8');
        const resHeaders = new Map(
          Object.entries(res.headers).map(([k, v]) => [
            k,
            Array.isArray(v) ? v.join(', ') : (v ?? ''),
          ]),
        );
        const status = res.statusCode ?? 0;
        resolve({
          ok: status >= 200 && status < 300,
          status,
          statusText: res.statusMessage ?? '',
          headers: { get: (k: string) => resHeaders.get(k.toLowerCase()) ?? null },
          text: async () => body,
          json: async () => JSON.parse(body),
        } as unknown as Response);
      });
    });
    req.on('error', reject);
    if (init?.body) req.write(init.body as string);
    req.end();
  });

function newClient(): SupabaseClient {
  return createClient(LIVE_URL!, KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: nodeFetch },
  });
}

live('real Supabase (live)', () => {
  let client: SupabaseClient;
  let auth: ReturnType<typeof createAuthService>;
  let sync: ReturnType<typeof createSyncEngine>;
  let children: ReturnType<typeof createChildRepo>;
  let progress: ReturnType<typeof createProgressRepo>;

  beforeAll(() => {
    client = newClient();
    auth = createAuthService(() => client);
    const kv = createMemoryKV();
    sync = createSyncEngine({
      kv,
      execute: createSupabaseExecutor(client),
      isOnline: async () => true,
    });
    const deps = {
      kv,
      getUserId: auth.getUserId,
      sink: sync,
      puller: createSupabasePuller(client, { pending: sync.pending, isOnline: async () => true }),
      now: () => new Date().toISOString(),
    };
    children = createChildRepo(deps);
    progress = createProgressRepo(deps);
  });

  const email = process.env.SUPABASE_LIVE_EMAIL ?? `soundsprout.phase1.${Date.now()}@gmail.com`;
  const password = process.env.SUPABASE_LIVE_PASSWORD ?? `Sprout-${Date.now()}`;
  let userId = '';
  let childId = '';

  it('signs up (or in) a parent and creates their profile row', async () => {
    if (!process.env.SUPABASE_LIVE_EMAIL) await auth.signUp(email, password, 'Phase1 Test Parent');
    await auth.signIn(email, password);
    userId = (await auth.getUserId()) ?? '';
    expect(userId).not.toBe('');

    const { data, error } = await client.from('profiles').select('id').eq('id', userId);
    expect(error).toBeNull();
    expect(data).toHaveLength(1); // made by the on_auth_user_created trigger
  });

  it('creates a child (local first, then synced) with its settings', async () => {
    const child = await children.create(
      { name: 'Live Test', avatar: 'fox', ageBand: '6-10', track: 'lisp', interests: ['animals'] },
      defaultSettingsForTrack('lisp'),
    );
    childId = child.id;
    await sync.flush();
    expect(sync.pending()).toBe(0);
    expect(sync.deadLetterCount()).toBe(0);

    const c = await client.from('children').select('id, parent_id, track').eq('id', childId);
    expect(c.error).toBeNull();
    expect(c.data?.[0]).toMatchObject({ id: childId, parent_id: userId, track: 'lisp' });
    const s = await client.from('child_settings').select('child_id').eq('child_id', childId);
    expect(s.data).toHaveLength(1);
  });

  it('logs a session with an attempt and its summary', async () => {
    const sessionId = await progress.startSession(childId);
    await progress.logAttempt({
      sessionId,
      childId,
      wordId: 'sun',
      result: 'close',
      similarity: 0.8,
      detectedIssue: 's_as_th',
      responseMs: 1200,
      attemptNo: 1,
    });
    await progress.endSession({
      sessionId,
      childId,
      wordsPracticed: 1,
      correct: 0,
      close: 1,
      starsEarned: 1,
      newlyMastered: [],
      calmTriggers: 0,
      durationSec: 30,
    });
    await sync.flush();
    expect(sync.pending()).toBe(0);
    expect(sync.deadLetterCount()).toBe(0);

    const a = await client.from('attempts').select('*').eq('session_id', sessionId);
    expect(a.error).toBeNull();
    expect(a.data).toHaveLength(1);
    expect(a.data?.[0]).toMatchObject({ child_id: childId, word_id: 'sun', result: 'close' });
    // Privacy: no audio or transcript columns exist.
    expect(Object.keys(a.data![0]).some((k) => /audio|transcript/i.test(k))).toBe(false);
  });

  it('saves progress for the two new practice levels', async () => {
    const { data, error } = await client
      .from('level_progress')
      .upsert([11, 12].map((level) => ({ child_id: childId, level, unlocked: true })))
      .select('level')
      .order('level');
    expect(error).toBeNull();
    expect(data).toEqual([{ level: 11 }, { level: 12 }]);
  });

  it('RLS: a signed-out client sees none of this data', async () => {
    const anon = newClient();
    for (const table of ['profiles', 'children', 'child_settings', 'sessions', 'attempts']) {
      const { data } = await anon.from(table).select('*').limit(5);
      expect(data ?? []).toHaveLength(0);
    }
  });

  it('RLS: another parent cannot see or change this child', async () => {
    const other = newClient();
    const otherEmail = `soundsprout.phase1.other.${Date.now()}@gmail.com`;
    const su = await other.auth.signUp({ email: otherEmail, password });
    if (!su.data.session) return; // email confirmation is on: cannot make a second user here
    const read = await other.from('children').select('id').eq('id', childId);
    expect(read.data ?? []).toHaveLength(0);
    await other.from('children').update({ name: 'Hacked' }).eq('id', childId);
    const check = await client.from('children').select('name').eq('id', childId);
    expect(check.data?.[0]?.name).toBe('Live Test');
  });
});
