import { createMemoryKV } from '../src/services/local/kv';
import { createMockServices, MOCK_CHILDREN } from '../src/services/mocks';

const ALI = MOCK_CHILDREN[0].id;

/** Each call is one start of the demo app; the same storage is the same phone. */
const start = (phone: ReturnType<typeof createMemoryKV>) => createMockServices(undefined, phone);

async function playOneSession(app: ReturnType<typeof start>) {
  const sessionId = await app.progress.startSession(ALI);
  await app.progress.logAttempt({
    sessionId,
    childId: ALI,
    wordId: 'elephant',
    result: 'correct',
    similarity: 1,
    responseMs: 1000,
    attemptNo: 1,
  });
  await app.progress.endSession({
    sessionId,
    childId: ALI,
    wordsPracticed: 1,
    correct: 1,
    close: 0,
    starsEarned: 3,
    newlyMastered: [],
    levelUnlocked: 2,
    calmTriggers: 0,
    durationSec: 60,
  });
}

describe('demo progress on the phone', () => {
  it('keeps sessions, words and levels after the app closes', async () => {
    const phone = createMemoryKV();
    const first = start(phone);
    await playOneSession(first);
    const stats = await first.progress.getStats(ALI);
    const words = await first.progress.getWordProgress(ALI);
    const levels = await first.progress.getLevelProgress(ALI);

    const second = start(phone);
    expect((await second.progress.getStats(ALI)).sessionsCount).toBe(stats.sessionsCount);
    expect(await second.progress.getWordProgress(ALI)).toEqual(words);
    expect(await second.progress.getLevelProgress(ALI)).toEqual(levels);
    expect(levels.find((l) => l.level === 2)?.unlocked).toBe(true);
  });

  it('keeps changed settings, new children and removed children', async () => {
    const phone = createMemoryKV();
    const first = start(phone);
    await first.progress.getStats(ALI); // the sample history is ready
    const settings = await first.settings.update(ALI, { ttsRate: 0.55 });
    const { childId: _childId, ...rest } = settings;
    const zara = await first.children.create(
      { name: 'Zara', avatar: 'fox', ageBand: '6-10', track: 'lisp', interests: [] },
      rest,
    );
    await first.children.remove(MOCK_CHILDREN[1].id);

    const second = start(phone);
    const ids = (await second.children.list()).map((c) => c.id);
    expect(ids).toContain(zara.id);
    expect(ids).not.toContain(MOCK_CHILDREN[1].id);
    expect((await second.settings.get(ALI)).ttsRate).toBe(0.55);
  });

  it('starts the sample data again if the app closed before it was complete', async () => {
    const clean = await start(createMemoryKV()).progress.getStats(ALI);
    const phone = createMemoryKV();
    start(phone);
    // What the phone holds when the app is closed at once.
    const cut = createMemoryKV();
    for (const key of phone.keys()) cut.setJSON(key, phone.getJSON(key, null));

    const stats = await start(cut).progress.getStats(ALI);
    expect(stats.sessionsCount).toBe(clean.sessionsCount);
    expect(await start(cut).children.list()).toHaveLength(MOCK_CHILDREN.length);
  });
});
