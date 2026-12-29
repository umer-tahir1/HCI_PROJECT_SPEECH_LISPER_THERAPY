import { getLevelWords } from '../../content';
import type { ProgressRepo, Services, SessionSummary } from '../../types';
import { starsForSession, unlocksNextLevel } from '../../engine/mastery';
import { K } from '../local/keys';
import { createMemoryKV, type KV } from '../local/kv';
import { noopPuller, noopSink, type RepoDeps } from '../local/types';
import { createChildRepo } from '../supabase/childRepo';
import { createProgressRepo } from '../supabase/progressRepo';
import { createSettingsRepo } from '../supabase/settingsRepo';
import { defaultSettingsForTrack } from '../defaultSettings';
import { createMockAuth } from './auth';
import { MOCK_CHILDREN, MOCK_USER_ID } from './data';
import { createMockStt, mockTts, type MockSttControl } from './speech';

export { MOCK_CHILDREN, MOCK_USER_ID } from './data';
export type { MockHearing, MockSttControl } from './speech';

const SEEDED_KEY = 'demo:seeded';

/** Back-dated practice history so the parent dashboard has something to show. */
async function seedHistory(kv: KV, deps: Omit<RepoDeps, 'now'>) {
  const clock = { t: Date.now() };
  const seedDeps: RepoDeps = { ...deps, now: () => new Date(clock.t).toISOString() };
  const progress = createProgressRepo(seedDeps);
  const pattern: ('correct' | 'close' | 'try_again')[] = [
    'correct',
    'correct',
    'close',
    'correct',
    'try_again',
  ];

  for (const child of MOCK_CHILDREN) {
    const words = getLevelWords(1, child.track);
    for (const daysAgo of [6, 4, 3, 1, 0]) {
      clock.t = Date.now() - daysAgo * 86_400_000 - 3_600_000;
      const sessionId = await progress.startSession(child.id);
      let correct = 0;
      let close = 0;
      const picked = words.slice(0, 5);
      for (let i = 0; i < picked.length; i++) {
        const result = pattern[(i + daysAgo) % pattern.length];
        if (result === 'correct') correct += 1;
        if (result === 'close') close += 1;
        await progress.logAttempt({
          sessionId,
          childId: child.id,
          wordId: picked[i].id,
          result,
          similarity: result === 'correct' ? 0.9 : result === 'close' ? 0.5 : 0.2,
          responseMs: 1500 + i * 300,
          attemptNo: 1,
        });
      }
      clock.t += 6 * 60_000;
      const stars = starsForSession(correct, close, picked.length);
      const summary: SessionSummary = {
        sessionId,
        childId: child.id,
        wordsPracticed: picked.length,
        correct,
        close,
        starsEarned: stars,
        newlyMastered: [],
        calmTriggers: daysAgo === 3 ? 1 : 0,
        durationSec: 360,
        // The lisp child is a little ahead: level 2 opened yesterday, level 3 today. (Every
        // 2-star session opens the next level, as in a real session.)
        levelUnlocked:
          child.track === 'lisp' && unlocksNextLevel(stars) && daysAgo <= 1
            ? 3 - daysAgo
            : undefined,
      };
      await progress.endSession(summary);
    }
  }
}

export interface MockServices extends Services {
  /** Test/demo handle to change what the pretend child says. */
  sttControl: MockSttControl;
}

/**
 * Demo services: instant, no network, with one parent and one child per track. Data stays in
 * memory, or in `kv` when one is given (the app passes the phone's storage).
 */
export function createMockServices(
  speech?: Pick<Services, 'tts' | 'stt'>,
  kv: KV = createMemoryKV(),
): MockServices {
  const auth = createMockAuth(true);
  const deps: RepoDeps = {
    kv,
    getUserId: auth.getUserId,
    sink: noopSink,
    puller: noopPuller,
    now: () => new Date().toISOString(),
  };

  // Sample data is written once per phone. If the app closed before it was complete, start again.
  // Progress calls wait for the history so nobody sees half-seeded data.
  let seeded = Promise.resolve();
  if (!kv.getJSON(SEEDED_KEY, false)) {
    kv.keys().forEach((key) => kv.remove(key));
    kv.setJSON(K.children(MOCK_USER_ID), MOCK_CHILDREN);
    for (const c of MOCK_CHILDREN) {
      kv.setJSON(K.settings(c.id), { ...defaultSettingsForTrack(c.track), childId: c.id });
    }
    seeded = seedHistory(kv, deps).then(() => kv.setJSON(SEEDED_KEY, true));
  }
  const realProgress = createProgressRepo(deps);
  const progress: ProgressRepo = {
    startSession: async (...a) => (await seeded, realProgress.startSession(...a)),
    logAttempt: async (...a) => (await seeded, realProgress.logAttempt(...a)),
    endSession: async (...a) => (await seeded, realProgress.endSession(...a)),
    getWordProgress: async (...a) => (await seeded, realProgress.getWordProgress(...a)),
    getLevelProgress: async (...a) => (await seeded, realProgress.getLevelProgress(...a)),
    getStats: async (...a) => (await seeded, realProgress.getStats(...a)),
    resetChild: async (...a) => (await seeded, realProgress.resetChild(...a)),
  };

  const mock = createMockStt();
  return {
    auth,
    children: createChildRepo(deps),
    settings: createSettingsRepo(deps),
    progress,
    tts: speech?.tts ?? mockTts,
    stt: speech?.stt ?? mock.stt,
    sttControl: mock.control,
  };
}
