import { resetGames } from '../../features/games/games';
import { getWord } from '../../content';
import { applyAttempt, currentLevel, unlocksNextLevel } from '../../engine/mastery';
import type {
  Attempt,
  LevelProgress,
  ProgressRepo,
  SessionSummary,
  WordProgress,
} from '../../types';
import { newId } from '../ids';
import { K } from '../local/keys';
import type { RepoDeps, SessionRecord } from '../local/types';
import { computeStats } from '../statsCalc';
import { attemptToRow, levelProgressToRow, sessionToRow, wordProgressToRow } from './mappers';

const MAX_LOCAL_ATTEMPTS = 1500;
const PULL_EVERY_MS = 60_000;

function soundsOf(wordId: string) {
  try {
    return getWord(wordId).targetSounds;
  } catch {
    return []; // a word that no longer exists in the library
  }
}

export function createProgressRepo(deps: RepoDeps): ProgressRepo {
  const { kv, sink, puller, now } = deps;
  const lastPull = new Map<string, number>();

  const sessionsOf = (id: string) => kv.getJSON<SessionRecord[]>(K.sessions(id), []);
  const attemptsOf = (id: string) => kv.getJSON<Attempt[]>(K.attempts(id), []);
  const wordsOf = (id: string) => kv.getJSON<WordProgress[]>(K.wordProgress(id), []);
  const levelsOf = (id: string): LevelProgress[] => {
    const saved = kv.getJSON<LevelProgress[]>(K.levelProgress(id), []);
    // A new child always starts with level 1 open.
    return saved.length
      ? saved
      : [{ childId: id, level: 1, stars: 0, unlocked: true, completed: false }];
  };

  const union = <T>(remote: T[], local: T[], key: (x: T) => string): T[] => {
    const map = new Map<string, T>(local.map((x) => [key(x), x]));
    for (const r of remote) map.set(key(r), r); // server wins when nothing is waiting to upload
    return [...map.values()];
  };

  async function maybePull(childId: string) {
    if (Date.now() - (lastPull.get(childId) ?? 0) < PULL_EVERY_MS) return;
    lastPull.set(childId, Date.now());
    const remote = await puller.pullChildData(childId).catch(() => null);
    if (!remote) return;
    kv.setJSON(
      K.sessions(childId),
      union(remote.sessions, sessionsOf(childId), (s) => s.id),
    );
    kv.setJSON(
      K.attempts(childId),
      union(remote.attempts, attemptsOf(childId), (a) => a.id).slice(-MAX_LOCAL_ATTEMPTS),
    );
    kv.setJSON(
      K.wordProgress(childId),
      union(remote.wordProgress, wordsOf(childId), (w) => w.wordId),
    );
    if (remote.levelProgress.length) {
      kv.setJSON(
        K.levelProgress(childId),
        union(remote.levelProgress, levelsOf(childId), (l) => String(l.level)),
      );
    }
  }

  return {
    async startSession(childId) {
      const record: SessionRecord = {
        id: newId(),
        childId,
        startedAt: now(),
        wordsPracticed: 0,
        correct: 0,
        close: 0,
        starsEarned: 0,
        calmTriggers: 0,
        durationSec: 0,
      };
      kv.setJSON(K.sessions(childId), [...sessionsOf(childId), record]);
      sink.enqueue({
        table: 'sessions',
        kind: 'upsert',
        rows: [sessionToRow(record)],
        onConflict: 'id',
      });
      return record.id;
    },

    async logAttempt(a) {
      const attempt: Attempt = { ...a, id: newId(), createdAt: now() };
      const all = attemptsOf(a.childId);
      const firstCorrect =
        a.result === 'correct' &&
        !all.some(
          (x) => x.sessionId === a.sessionId && x.wordId === a.wordId && x.result === 'correct',
        );
      kv.setJSON(K.attempts(a.childId), [...all, attempt].slice(-MAX_LOCAL_ATTEMPTS));

      const words = wordsOf(a.childId);
      const prev = words.find((w) => w.wordId === a.wordId);
      const updated = applyAttempt(prev, attempt, firstCorrect, attempt.createdAt);
      kv.setJSON(K.wordProgress(a.childId), [
        ...words.filter((w) => w.wordId !== a.wordId),
        updated,
      ]);

      sink.enqueue({
        table: 'attempts',
        kind: 'upsert',
        rows: [attemptToRow(attempt)],
        onConflict: 'id',
      });
      sink.enqueue({
        table: 'word_progress',
        kind: 'upsert',
        rows: [wordProgressToRow(updated)],
        onConflict: 'child_id,word_id',
      });
    },

    async endSession(summary: SessionSummary) {
      const sessions = sessionsOf(summary.childId);
      const cur = sessions.find((s) => s.id === summary.sessionId);
      const record: SessionRecord = {
        ...(cur ?? {
          id: summary.sessionId,
          childId: summary.childId,
          startedAt: now(),
        }),
        endedAt: now(),
        wordsPracticed: summary.wordsPracticed,
        correct: summary.correct,
        close: summary.close,
        starsEarned: summary.starsEarned,
        calmTriggers: summary.calmTriggers,
        durationSec: summary.durationSec,
      };
      kv.setJSON(K.sessions(summary.childId), [
        ...sessions.filter((s) => s.id !== record.id),
        record,
      ]);
      sink.enqueue({
        table: 'sessions',
        kind: 'upsert',
        rows: [sessionToRow(record)],
        onConflict: 'id',
      });

      // Level progress: stars go to the level the child is on; 2+ stars completes it.
      const levels = levelsOf(summary.childId);
      const level = currentLevel(levels);
      const stars = Math.max(
        levels.find((l) => l.level === level)?.stars ?? 0,
        summary.starsEarned,
      ) as LevelProgress['stars'];
      const changed: LevelProgress[] = [
        {
          childId: summary.childId,
          level,
          stars,
          unlocked: true,
          completed: unlocksNextLevel(stars) || !!levels.find((l) => l.level === level)?.completed,
        },
      ];
      if (summary.levelUnlocked) {
        const existing = levels.find((l) => l.level === summary.levelUnlocked);
        changed.push({
          childId: summary.childId,
          level: summary.levelUnlocked,
          stars: existing?.stars ?? 0,
          unlocked: true,
          completed: existing?.completed ?? false,
        });
      }
      const changedLevels = new Set(changed.map((c) => c.level));
      kv.setJSON(K.levelProgress(summary.childId), [
        ...levels.filter((l) => !changedLevels.has(l.level)),
        ...changed,
      ]);
      sink.enqueue({
        table: 'level_progress',
        kind: 'upsert',
        rows: changed.map(levelProgressToRow),
        onConflict: 'child_id,level',
      });
    },

    async getWordProgress(childId) {
      await maybePull(childId);
      return wordsOf(childId);
    },

    async getLevelProgress(childId) {
      await maybePull(childId);
      return [...levelsOf(childId)].sort((a, b) => a.level - b.level);
    },

    async getStats(childId) {
      await maybePull(childId);
      return computeStats({
        attempts: attemptsOf(childId),
        sessions: sessionsOf(childId),
        wordProgress: wordsOf(childId),
        levelProgress: levelsOf(childId),
        soundsOf,
      });
    },

    async resetChild(childId) {
      resetGames(childId);

      for (const key of [K.sessions, K.attempts, K.wordProgress, K.levelProgress]) {
        kv.remove(key(childId));
      }
      lastPull.delete(childId);
      for (const table of ['attempts', 'sessions', 'word_progress', 'level_progress'] as const) {
        sink.enqueue({ table, kind: 'delete', match: { child_id: childId } });
      }
    },
  };
}
