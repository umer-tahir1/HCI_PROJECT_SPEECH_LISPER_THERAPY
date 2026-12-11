/**
 * Phase 2 "Done when": a setting changed in the parent area changes the next session.
 * The settings screen saves through services.settings.update; the session reads them.
 */
import { createSessionController, type SessionUi } from '../src/features/session/controller';
import { createMockServices } from '../src/services/mocks';
import { createMockStt, type MockHearing } from '../src/services/mocks/speech';
import type { Child, ChildSettings, TtsService } from '../src/types';

const tick = () => new Promise<void>((r) => setImmediate(r));

async function runSession(patch: Partial<ChildSettings>, hearing: MockHearing[]) {
  const rates: number[] = [];
  const tts: TtsService = {
    async speak(_t, opts) {
      rates.push(opts?.rate ?? -1);
      opts?.onDone?.();
    },
    async speakSyllables(_s, opts) {
      rates.push(opts?.rate ?? -1);
    },
    stop() {},
  };
  const mock = createMockStt(0);
  mock.control.setScript(hearing);
  const services = createMockServices({ tts, stt: mock.stt });
  const child = (await services.children.list()).find((c) => c.track === 'lisp') as Child;

  // What the parent settings screen does:
  await services.settings.update(child.id, patch);
  const settings = await services.settings.get(child.id);

  const uis: SessionUi[] = [];
  let done = false;
  const ctrl = createSessionController(
    {
      child,
      settings,
      services: { tts, stt: mock.stt, progress: services.progress },
      onCalm: () => queueMicrotask(() => ctrl.resume()),
      onFinish: () => (done = true),
      onExit: () => undefined,
      sleep: async () => {},
    },
    (ui) => uis.push(ui),
  );
  const run = ctrl.start();
  for (let i = 0; i < 400 && !done; i++) {
    if (ctrl.getUi().phase === 'assist') ctrl.assistAnswer('correct');
    await tick();
  }
  await run;
  return { rates, uis, settings };
}

describe('parent settings change the next session', () => {
  it('saves the change', async () => {
    const { settings } = await runSession({ visualIntensity: 'soft', ttsRate: 0.5 }, ['correct']);
    expect(settings.visualIntensity).toBe('soft');
    expect(settings.ttsRate).toBe(0.5);
  });

  it('uses the new voice speed (adaptive off keeps it exactly)', async () => {
    const { rates } = await runSession({ ttsRate: 0.5, adaptiveEnabled: false }, [
      'wrong',
      'wrong',
      'silent',
      'correct',
    ]);
    const spoken = rates.filter((r) => r > 0);
    expect(spoken.length).toBeGreaterThan(0);
    // Whole words are said at 0.5; syllables may be slowed further, never sped up.
    expect(spoken.every((r) => r <= 0.5)).toBe(true);
    expect(spoken).toContain(0.5);
  });

  it('grown-up decides: the session asks the grown-up instead of listening', async () => {
    const { uis } = await runSession({ parentAssistMode: true }, ['correct']);
    expect(uis.some((u) => u.phase === 'assist' && u.usingAssist)).toBe(true);
    expect(uis.some((u) => u.phase === 'listening')).toBe(false);
  });
});
