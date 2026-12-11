import { LEVELS, getWord } from '../src/content';
import { getTrackConfig } from '../src/config/tracks';
import { createSessionController, type SessionUi } from '../src/features/session/controller';
import {
  betterResult,
  buildSummary,
  listenTimeoutMs,
  nextLevelToUnlock,
  pickSessionWords,
} from '../src/features/session/sessionLogic';
import { defaultSettingsForTrack } from '../src/services/defaultSettings';
import { createMockServices } from '../src/services/mocks';
import { createMockStt, mockTts, type MockHearing } from '../src/services/mocks/speech';
import { SttModelMissingError, SttUnavailableError } from '../src/services/speech/sttHelpers';
import type { Child, SessionSummary, SttService, Track } from '../src/types';

const tick = () => new Promise<void>((r) => setImmediate(r));
async function waitFor(cond: () => boolean, label = 'condition') {
  for (let i = 0; i < 500; i++) {
    if (cond()) return;
    await tick();
  }
  throw new Error(`Timed out waiting for ${label}`);
}

async function setup(
  track: Track,
  overrides: Partial<ReturnType<typeof defaultSettingsForTrack>> = {},
) {
  const mock = createMockStt(0);
  const services = createMockServices({ tts: mockTts, stt: mock.stt });
  const child: Child = await services.children.create(
    {
      name: 'Test',
      avatar: 'fox',
      ageBand: track === 'lisp' || track === 'general' ? '6-10' : '1-5',
      track,
      interests: [],
    },
    { ...defaultSettingsForTrack(track), ...overrides },
  );
  const settings = await services.settings.get(child.id);
  const uis: SessionUi[] = [];
  const events = { calm: 0, finished: null as SessionSummary | null, exited: 0 };
  const make = (stt: SttService = mock.stt) => {
    let ctrl: ReturnType<typeof createSessionController>;
    ctrl = createSessionController(
      {
        child,
        settings,
        services: { tts: mockTts, stt, progress: services.progress },
        onCalm: () => {
          events.calm += 1;
          queueMicrotask(() => ctrl.resume());
        },
        onFinish: (s) => (events.finished = s),
        onExit: () => (events.exited += 1),
        sleep: async () => {},
      },
      (ui) => uis.push(ui),
    );
    return ctrl;
  };
  return { services, child, mock, uis, events, make };
}

const script = (...s: MockHearing[]) => s;

describe('session logic helpers', () => {
  it('betterResult ranks correct > close > try_again > no_speech', () => {
    expect(betterResult(undefined, 'no_speech')).toBe('no_speech');
    expect(betterResult('no_speech', 'close')).toBe('close');
    expect(betterResult('correct', 'try_again')).toBe('correct');
  });
  it('calm tracks get a longer listening window', () => {
    expect(listenTimeoutMs(getTrackConfig('autism'))).toBeGreaterThan(
      listenTimeoutMs(getTrackConfig('lisp')),
    );
  });
  it('next level only opens with 2+ stars, if it exists and is not open', () => {
    expect(nextLevelToUnlock(1, 1, [])).toBeUndefined();
    expect(nextLevelToUnlock(1, 2, [])).toBe(2);
    expect(nextLevelToUnlock(2, 3, [], 2)).toBeUndefined();
    expect(
      nextLevelToUnlock(1, 3, [
        { childId: 'c', level: 2, stars: 0, unlocked: true, completed: false },
      ]),
    ).toBeUndefined();
  });
  it('pickSessionWords adds up to 2 unmastered review words and respects the max', () => {
    const w = (id: string) => ({ id }) as never;
    const level = ['a', 'b', 'c', 'd', 'e', 'f'].map(w);
    const prev = ['p1', 'p2', 'p3'].map(w);
    const ids = (list: { id: string }[]) => list.map((x) => x.id);
    expect(ids(pickSessionWords(level, prev, new Set(), 5))).toEqual(['a', 'b', 'c', 'p1', 'p2']);
    expect(ids(pickSessionWords(level, prev, new Set(['p1']), 5))).toEqual([
      'a',
      'b',
      'c',
      'p2',
      'p3',
    ]);
    expect(ids(pickSessionWords(level, [], new Set(), 4))).toEqual(['a', 'b', 'c', 'd']);
    expect(pickSessionWords(level, prev, new Set(), 8)).toHaveLength(8);
  });
  it('buildSummary counts best results and only new masteries', () => {
    const s = buildSummary({
      sessionId: 's',
      childId: 'c',
      best: new Map([
        ['a', 'correct'],
        ['b', 'close'],
        ['c', 'try_again'],
      ] as const),
      stars: 2,
      masteredBefore: new Set(['x']),
      masteredAfter: ['x', 'a'],
      calmTriggers: 1,
      durationSec: 90,
    });
    expect(s).toMatchObject({
      wordsPracticed: 3,
      correct: 1,
      close: 1,
      newlyMastered: ['a'],
      calmTriggers: 1,
    });
  });
});

describe('a full session on mocks', () => {
  it.each(['lisp', 'autism', 'both', 'general'] as const)(
    '%s track finishes and saves',
    async (track) => {
      const t = await setup(track);
      t.mock.control.setScript(script('correct'));
      await t.make().start();
      expect(t.events.finished).not.toBeNull();
      const s = t.events.finished!;
      expect(s.wordsPracticed).toBeGreaterThan(0);
      expect(s.correct).toBe(s.wordsPracticed);
      expect(s.starsEarned).toBe(3);
      const stats = await t.services.progress.getStats(t.child.id);
      expect(stats.sessionsCount).toBe(1);
      expect(stats.accuracyOverall).toBe(1);
    },
  );

  it('uses track-specific words: lisp words have s/z/th, autism words are the plain list', async () => {
    const lisp = await setup('lisp');
    const autism = await setup('autism');
    lisp.mock.control.setScript(script('correct'));
    autism.mock.control.setScript(script('correct'));
    await lisp.make().start();
    await autism.make().start();
    const lispWords = new Set(
      lisp.uis
        .map((u) => u.card)
        .filter(Boolean)
        .map((c) => c!.id),
    );
    const autismWords = new Set(
      autism.uis
        .map((u) => u.card)
        .filter(Boolean)
        .map((c) => c!.id),
    );
    expect([...lispWords].every((id) => getWord(id).targetSounds.length > 0)).toBe(true);
    expect([...autismWords].every((id) => LEVELS[0].wordIds.includes(id))).toBe(true);
    // autism plans fewer words than the lisp-style plans would (5 vs 8 per session), and never repeats.
    expect(autismWords.size).toBeLessThanOrEqual(getTrackConfig('autism').wordsPerSession);
  });

  it('walks the schedule warmup → practice → break → reward', async () => {
    const t = await setup('autism');
    t.mock.control.setScript(script('correct'));
    await t.make().start();
    const seen = [...new Set(t.uis.map((u) => u.scheduleIndex))];
    expect(seen).toEqual([0, 1, 2, 3]);
  });

  it('saves every attempt as it happens (autosave)', async () => {
    const t = await setup('autism');
    t.mock.control.setScript(script('correct'));
    const ctrl = t.make();
    const run = ctrl.start();
    await waitFor(() => t.uis.some((u) => u.phase === 'feedback'));
    await tick();
    const statsMid = await t.services.progress.getWordProgress(t.child.id);
    expect(statsMid.length).toBeGreaterThan(0); // saved before the session ended
    await run;
  });

  it('a lisp sound counts as correct on the autism track but not on the lisp track', async () => {
    const autism = await setup('autism');
    autism.mock.control.setScript(script('lisp', 'correct'));
    await autism.make().start();
    const aAttempts = await autism.services.progress.getStats(autism.child.id);
    expect(aAttempts.accuracyOverall).toBe(1);

    const lisp = await setup('lisp');
    lisp.mock.control.setScript(script('lisp', 'correct', 'correct', 'correct'));
    await lisp.make().start();
    const lStats = await lisp.services.progress.getStats(lisp.child.id);
    expect(lStats.accuracyOverall).toBeLessThan(1); // the lisp attempt was not "correct"
  });

  it('retries a missed word with help, then moves on after the max tries', async () => {
    const t = await setup('general');
    t.mock.control.setScript(script('wrong'));
    await t.make().start();
    const attempts = (await t.services.progress.getStats(t.child.id)).accuracyOverall;
    expect(attempts).toBe(0);
    expect(t.events.finished?.correct).toBe(0);
    expect(t.events.finished?.starsEarned).toBe(1); // finishing always earns a star
  });

  it('a second session masters words and unlocks the next level', async () => {
    const t = await setup('autism');
    t.mock.control.setScript(script('correct'));
    await t.make().start();
    expect(t.events.finished?.levelUnlocked).toBe(2);
    t.events.finished = null;
    await t.make().start();
    const second = t.events.finished as SessionSummary | null;
    expect(second?.newlyMastered.length).toBeGreaterThan(0);
    const levels = await t.services.progress.getLevelProgress(t.child.id);
    expect(levels.find((l) => l.level === 2)?.unlocked).toBe(true);
  });
});

describe('calm mode', () => {
  it('staying silent opens Calm on the autism track after 2 misses, then the session carries on', async () => {
    const t = await setup('autism');
    t.mock.control.setScript(script('silent', 'silent', 'correct'));
    await t.make().start();
    expect(t.events.calm).toBeGreaterThanOrEqual(1);
    expect(t.events.finished).not.toBeNull();
    expect(t.events.finished!.calmTriggers).toBeGreaterThanOrEqual(1);
  });

  it('the lisp track is more patient: 2 silent attempts do not open Calm', async () => {
    const t = await setup('lisp');
    t.mock.control.setScript(script('silent', 'silent', 'correct'));
    await t.make().start();
    expect(t.events.calm).toBe(0);
  });

  it('does not open Calm when the parent turned calm mode off', async () => {
    const t = await setup('autism', { calmModeEnabled: false });
    t.mock.control.setScript(script('silent', 'silent', 'silent', 'silent', 'correct'));
    await t.make().start();
    expect(t.events.calm).toBe(0);
  });

  it('tapping fast while listening opens Calm', async () => {
    const t = await setup('autism');
    let release: (() => void) | null = null;
    let first = true;
    const stt: SttService = {
      ...t.mock.stt,
      listen: ({ targetWord }) =>
        first
          ? ((first = false),
            new Promise((resolve) => {
              release = () => resolve({ transcripts: [], durationMs: 0 });
            }))
          : Promise.resolve({ transcripts: [targetWord], durationMs: 0 }),
      stop: () => release?.(),
    };
    const ctrl = t.make(stt);
    const run = ctrl.start();
    await waitFor(() => ctrl.getUi().phase === 'listening', 'listening');
    ctrl.registerTap();
    ctrl.registerTap();
    ctrl.registerTap();
    await run;
    expect(t.events.calm).toBe(1);
    expect(t.events.finished).not.toBeNull();
  });
});

describe('parent assist mode and fallbacks', () => {
  it('shows the assist phase and uses the parent’s answers', async () => {
    const t = await setup('general', { parentAssistMode: true });
    const ctrl = t.make();
    const run = ctrl.start();
    for (let i = 0; i < 20 && !t.events.finished; i++) {
      await waitFor(
        () =>
          ctrl.getUi().phase === 'assist' ||
          ctrl.getUi().phase === 'done' ||
          t.events.finished !== null,
        'assist',
      );
      if (ctrl.getUi().phase === 'assist') ctrl.assistAnswer('correct');
      await tick();
    }
    await run;
    expect(t.uis.some((u) => u.phase === 'assist')).toBe(true);
    expect(t.events.finished?.correct).toBe(t.events.finished?.wordsPracticed);
  });

  it('falls back to a grown-up when speech recognition is unavailable', async () => {
    const t = await setup('general');
    const stt: SttService = {
      ...t.mock.stt,
      listen: () => Promise.reject(new SttUnavailableError()),
    };
    const ctrl = t.make(stt);
    const run = ctrl.start();
    await waitFor(() => ctrl.getUi().phase === 'assist', 'assist fallback');
    expect(ctrl.getUi().usingAssist).toBe(true);
    for (let i = 0; i < 80 && !t.events.finished; i++) {
      if (ctrl.getUi().phase === 'assist') ctrl.assistAnswer('close');
      await tick();
    }
    await run;
    expect(t.events.finished).not.toBeNull();
  });

  it('asks a grown-up for one word only while the offline speech model is missing', async () => {
    const t = await setup('general');
    let calls = 0;
    const stt: SttService = {
      ...t.mock.stt,
      listen: (opts) => {
        calls += 1;
        // First try: model still downloading. Afterwards the mic works again.
        return calls === 1 ? Promise.reject(new SttModelMissingError()) : t.mock.stt.listen(opts);
      },
    };
    t.mock.control.setScript(script('correct'));
    const ctrl = t.make(stt);
    const run = ctrl.start();
    await waitFor(() => ctrl.getUi().phase === 'assist', 'assist for one word');
    expect(ctrl.getUi().usingAssist).toBe(false);
    ctrl.assistAnswer('correct');
    await run;
    expect(calls).toBeGreaterThan(1); // the microphone was tried again
    expect(t.uis.filter((u) => u.phase === 'assist').length).toBeGreaterThan(0);
    expect(t.events.finished).not.toBeNull();
  });

  it('falls back to a grown-up when the microphone permission is refused', async () => {
    const t = await setup('general');
    const stt: SttService = { ...t.mock.stt, requestPermission: async () => false };
    const ctrl = t.make(stt);
    const run = ctrl.start();
    await waitFor(() => ctrl.getUi().phase === 'assist', 'assist');
    expect(ctrl.getUi().usingAssist).toBe(true);
    ctrl.cancel();
    await run;
  });
});

describe('leaving a session', () => {
  it('press-and-hold exit saves what was done and goes home without the reward', async () => {
    const t = await setup('autism');
    t.mock.control.setScript(script('correct'));
    const ctrl = t.make();
    const run = ctrl.start();
    await waitFor(() => t.uis.some((u) => u.phase === 'feedback'), 'first feedback');
    await ctrl.exit();
    await run;
    expect(t.events.exited).toBe(1);
    expect(t.events.finished).toBeNull();
    const stats = await t.services.progress.getStats(t.child.id);
    expect(stats.sessionsCount).toBe(1); // the partial session was closed and kept
  });

  it('exiting twice only leaves once', async () => {
    const t = await setup('autism');
    const ctrl = t.make();
    const run = ctrl.start();
    await waitFor(() => t.uis.length > 1, 'started');
    await Promise.all([ctrl.exit(), ctrl.exit()]);
    await run;
    expect(t.events.exited).toBe(1);
  });
});
