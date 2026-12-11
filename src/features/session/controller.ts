import { getTrackConfig } from '../../config/tracks';
import { getLevelWords } from '../../content';
import { adaptedTtsRate, decideNext, suggestDifficulty } from '../../engine/adaptive';
import { evaluate } from '../../engine/evaluator';
import {
  initialFrustration,
  isFrustrated,
  recordAttempt,
  recordTap,
  resetAfterCalm,
} from '../../engine/frustration';
import { currentLevel, starsForSession } from '../../engine/mastery';
import { SCHEDULE, planSession } from '../../engine/sessionPlanner';
import { SttUnavailableError } from '../../services/speech/sttHelpers';
import type {
  AttemptResult,
  Child,
  ChildSettings,
  Evaluation,
  MascotProps,
  PictureCardProps,
  ScheduleStep,
  Services,
  SessionSummary,
  TargetSound,
  WordCard,
} from '../../types';
import {
  betterResult,
  buildSummary,
  listenTimeoutMs,
  nextLevelToUnlock,
  pickSessionWords,
} from './sessionLogic';
import { sessionStrings as t } from './strings';

export type Phase =
  | 'starting'
  | 'modeling' // the app speaks the word
  | 'listening' // the app listens
  | 'assist' // a grown-up taps the result
  | 'feedback'
  | 'paused' // Calm-Down Mode is open
  | 'break'
  | 'done';

/** Everything the screen needs to draw. Contains no audio and no transcripts. */
export interface SessionUi {
  phase: Phase;
  card: WordCard | null;
  cardState: PictureCardProps['state'];
  highlight?: number; // syllable being spoken
  mouthSound?: TargetSound; // show the Mouth Guide for this sound
  mood: MascotProps['mood'];
  message: string;
  volume: number;
  wordIndex: number;
  totalWords: number;
  scheduleIndex: number; // index into SCHEDULE
  usingAssist: boolean;
}

export interface SessionDeps {
  child: Child;
  settings: ChildSettings;
  services: Pick<Services, 'tts' | 'stt' | 'progress'>;
  onCalm: () => void; // open Calm-Down Mode
  onFinish: (summary: SessionSummary) => void; // session finished → Reward
  onExit: () => void; // left early → Home
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
}

export interface SessionController {
  start(): Promise<void>;
  /** Calm-Down Mode closed: carry on with the same word. */
  resume(): void;
  /** Press-and-hold exit: saves what was done, then leaves. */
  exit(): Promise<void>;
  /** The screen unmounted: stop everything, save nothing more. */
  cancel(): void;
  /** Call on every touch; fast repeated taps can open Calm. */
  registerTap(): void;
  /** The mic was tapped while listening: stop early. */
  stopListening(): void;
  /** Parent assist: the grown-up picked a result. */
  assistAnswer(result: Extract<AttemptResult, 'correct' | 'close' | 'try_again'>): void;
  getUi(): SessionUi;
}

class CancelSignal extends Error {}
class CalmSignal extends Error {}

export const INITIAL_UI: SessionUi = {
  phase: 'starting',
  card: null,
  cardState: 'idle',
  mood: 'happy',
  message: '',
  volume: 0,
  wordIndex: 0,
  totalWords: 0,
  scheduleIndex: 0,
  usingAssist: false,
};

export function createSessionController(
  deps: SessionDeps,
  onUi: (ui: SessionUi) => void,
): SessionController {
  const { child, settings, services } = deps;
  const cfg = getTrackConfig(child.track);
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const now = deps.now ?? Date.now;

  let ui: SessionUi = { ...INITIAL_UI, usingAssist: settings.parentAssistMode };
  let cancelled = false;
  let calmRequested = false;
  let exiting = false;
  let frustration = initialFrustration();
  let assistFallback = settings.parentAssistMode;
  let resumeResolve: (() => void) | null = null;
  let assistResolve: ((r: AttemptResult) => void) | null = null;
  let stopVolume: (() => void) | null = null;

  let sessionId = '';
  let startMs = 0;
  let level = 1;
  let levelProgressBefore: Awaited<ReturnType<Services['progress']['getLevelProgress']>> = [];
  let masteredBefore = new Set<string>();
  let praiseIndex = 0;
  const recent: AttemptResult[] = [];
  const best = new Map<string, AttemptResult>();

  const set = (patch: Partial<SessionUi>) => {
    ui = { ...ui, ...patch };
    onUi(ui);
  };
  const guard = () => {
    if (cancelled) throw new CancelSignal();
    if (calmRequested) throw new CalmSignal();
  };
  const rate = () =>
    settings.adaptiveEnabled
      ? adaptedTtsRate(settings.ttsRate, suggestDifficulty(recent))
      : settings.ttsRate;

  async function say(text: string) {
    guard();
    set({ message: text });
    await services.tts.speak(text, { rate: rate() });
    guard();
  }

  /** Say the word slowly, syllable by syllable, lighting each one up on the card. */
  async function sayHelp(word: WordCard) {
    await say(t.slowly);
    if (word.syllables.length > 1) {
      for (let i = 0; i < word.syllables.length; i++) {
        set({ highlight: i });
        await services.tts.speakSyllables([word.syllables[i]], { rate: rate() });
        guard();
      }
      set({ highlight: undefined });
    }
    await say(word.word);
  }

  function waitForAssist(): Promise<AttemptResult> {
    return new Promise((resolve) => {
      assistResolve = resolve;
    });
  }

  async function getEvaluation(word: WordCard): Promise<{ ev: Evaluation; responseMs: number }> {
    const started = now();
    if (!assistFallback) {
      set({ phase: 'listening', cardState: 'listening', mood: 'thinking', message: t.listening });
      try {
        const { transcripts } = await services.stt.listen({
          targetWord: word.word,
          timeoutMs: listenTimeoutMs(cfg),
        });
        guard();
        return { ev: evaluate(word.word, transcripts, cfg), responseMs: now() - started };
      } catch (e) {
        if (e instanceof CancelSignal || e instanceof CalmSignal) throw e;
        // No recogniser at all: a grown-up helps for the rest of the session. Anything else
        // (e.g. the offline model is still downloading, or a one-off recogniser error) only
        // needs a grown-up for this word; the mic is tried again on the next word.
        if (e instanceof SttUnavailableError) {
          assistFallback = true;
          set({ usingAssist: true });
        }
      }
    }
    set({ phase: 'assist', cardState: 'idle', mood: 'idle', message: t.assistPrompt });
    const result = await waitForAssist();
    guard();
    const similarity = result === 'correct' ? 1 : result === 'close' ? 0.5 : 0.2;
    return { ev: { result, similarity }, responseMs: now() - started };
  }

  async function doCalm() {
    calmRequested = false;
    frustration = resetAfterCalm(frustration);
    services.tts.stop();
    services.stt.stop();
    set({ phase: 'paused', mood: 'calm', cardState: 'idle', message: '' });
    await new Promise<void>((resolve) => {
      resumeResolve = resolve;
      deps.onCalm();
    });
    if (cancelled) throw new CancelSignal();
  }

  async function playWord(word: WordCard, lead?: string) {
    let attemptNo = 0;
    let help = false;
    let intro = lead;
    for (;;) {
      try {
        attemptNo += 1;
        set({
          phase: 'modeling',
          card: word,
          cardState: 'idle',
          highlight: undefined,
          mouthSound: undefined,
          mood: 'happy',
          volume: 0,
        });
        if (intro) {
          await say(intro);
          intro = undefined;
        }
        await say(attemptNo === 1 ? t.modelWord(word.word) : t.tryAgain(word.word));
        if (help) await sayHelp(word);

        const { ev, responseMs } = await getEvaluation(word);
        guard();

        // Autosave after every attempt (never audio, never a transcript).
        await services.progress.logAttempt({
          sessionId,
          childId: child.id,
          wordId: word.id,
          result: ev.result,
          similarity: ev.similarity,
          detectedIssue: ev.detectedIssue,
          responseMs,
          attemptNo,
        });
        recent.push(ev.result);
        best.set(word.id, betterResult(best.get(word.id), ev.result));
        frustration = recordAttempt(frustration, ev.result);

        const success = ev.result === 'correct';
        const showMouth =
          !success &&
          word.targetSounds.length > 0 &&
          (child.track === 'lisp' || child.track === 'both' || child.ageBand === '6-10');
        set({
          phase: 'feedback',
          cardState: success ? 'success' : ev.result === 'close' ? 'close' : 'retry',
          mood: success ? 'cheer' : 'happy',
          mouthSound: showMouth ? word.targetSounds[0] : undefined,
        });
        await say(success ? t.praise(praiseIndex++) : t.niceTry);

        if (settings.calmModeEnabled && isFrustrated(frustration, cfg.calmTriggerScore)) {
          throw new CalmSignal();
        }

        const next = decideNext({
          result: ev.result,
          attemptNo,
          maxTries: cfg.maxTriesPerWord,
          adaptiveEnabled: settings.adaptiveEnabled,
        });
        if (next === 'next') {
          await sleep(cfg.pauseBetweenStepsMs);
          guard();
          return;
        }
        help = next === 'retry_with_help';
        await sleep(Math.round(cfg.pauseBetweenStepsMs / 2));
        guard();
      } catch (e) {
        if (!(e instanceof CalmSignal)) throw e;
        // Calm-Down Mode, then the same word again with a fresh start (no attempt is lost or counted).
        await doCalm();
        attemptNo = 0;
        help = false;
      }
    }
  }

  async function summarise(): Promise<SessionSummary> {
    const results = [...best.values()];
    const stars = starsForSession(
      results.filter((r) => r === 'correct').length,
      results.filter((r) => r === 'close').length,
      results.length,
    );
    const progressAfter = await services.progress.getWordProgress(child.id);
    return buildSummary({
      sessionId,
      childId: child.id,
      best,
      stars,
      masteredBefore,
      masteredAfter: progressAfter.filter((w) => w.mastered).map((w) => w.wordId),
      levelUnlocked: nextLevelToUnlock(level, stars, levelProgressBefore),
      calmTriggers: frustration.calmTriggers,
      durationSec: Math.max(0, Math.round((now() - startMs) / 1000)),
    });
  }

  async function start() {
    try {
      const [levels, wordProgress] = await Promise.all([
        services.progress.getLevelProgress(child.id),
        services.progress.getWordProgress(child.id),
      ]);
      levelProgressBefore = levels;
      level = currentLevel(levels);
      masteredBefore = new Set(wordProgress.filter((w) => w.mastered).map((w) => w.wordId));
      sessionId = await services.progress.startSession(child.id);
      startMs = now();
      guard();

      stopVolume = services.stt.onVolume((v) => {
        if (ui.phase === 'listening' && Math.abs(v - ui.volume) >= 0.3) set({ volume: v });
      });

      if (!assistFallback) {
        const granted = await services.stt.requestPermission().catch(() => false);
        if (!granted) {
          assistFallback = true;
          set({ usingAssist: true });
        }
      }

      const words = pickSessionWords(
        getLevelWords(level, child.track),
        level > 1 ? getLevelWords(level - 1, child.track) : [],
        masteredBefore,
        cfg.wordsPerSession,
      );
      const plan = planSession(words, child.interests, cfg);
      const all = [...plan.warmup, ...plan.practice];
      set({ totalWords: all.length });

      for (let i = 0; i < all.length; i++) {
        const inWarmup = i < plan.warmup.length;
        set({
          wordIndex: i,
          scheduleIndex: SCHEDULE.indexOf((inWarmup ? 'warmup' : 'practice') as ScheduleStep),
        });
        const lead =
          i === 0 ? t.intro(child.name) : i === plan.warmup.length ? t.nowPractise : t.nextFriend;
        await playWord(all[i], lead);
      }

      set({
        phase: 'break',
        scheduleIndex: SCHEDULE.indexOf('break'),
        card: null,
        cardState: 'idle',
        mouthSound: undefined,
        mood: 'calm',
      });
      await say(t.breakTime);
      await sleep(cfg.pauseBetweenStepsMs);
      guard();

      const summary = await summarise();
      await services.progress.endSession(summary);
      stopVolume?.();
      set({ phase: 'done', scheduleIndex: SCHEDULE.indexOf('reward'), message: '' });
      deps.onFinish(summary);
    } catch (e) {
      if (e instanceof CancelSignal) return;
      // Something unexpected: never leave a child stuck on a frozen screen.
      console.warn('Session stopped unexpectedly', e);
      await exit();
    }
  }

  function interrupt() {
    cancelled = true;
    services.tts.stop();
    services.stt.stop();
    stopVolume?.();
    resumeResolve?.();
    assistResolve?.('try_again');
  }

  async function exit() {
    if (exiting) return;
    exiting = true;
    interrupt();
    try {
      // Progress was saved after every attempt; close the session if anything was practised.
      if (sessionId && best.size > 0) await services.progress.endSession(await summarise());
    } catch (e) {
      console.warn('Could not close the session', e);
    }
    deps.onExit();
  }

  return {
    start,
    resume() {
      resumeResolve?.();
      resumeResolve = null;
    },
    exit,
    cancel: interrupt,
    registerTap() {
      if (cancelled || !settings.calmModeEnabled) return;
      if (ui.phase !== 'modeling' && ui.phase !== 'listening' && ui.phase !== 'feedback') return;
      frustration = recordTap(frustration, now());
      if (isFrustrated(frustration, cfg.calmTriggerScore) && !calmRequested) {
        calmRequested = true;
        services.tts.stop();
        services.stt.stop();
      }
    },
    stopListening() {
      if (ui.phase === 'listening') services.stt.stop();
    },
    assistAnswer(result) {
      assistResolve?.(result);
      assistResolve = null;
    },
    getUi: () => ui,
  };
}
