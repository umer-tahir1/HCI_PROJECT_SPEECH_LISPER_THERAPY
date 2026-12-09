import { currentLevel } from '../engine/mastery';
import type { Attempt, ChildStats, LevelProgress, TargetSound, WordProgress } from '../types';
import type { SessionRecord } from './local/types';

const SOUNDS: TargetSound[] = ['s', 'z', 'th'];

function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Build the parent-dashboard numbers from stored scores. Pure, so it is easy to test. */
export function computeStats(input: {
  attempts: Attempt[];
  sessions: SessionRecord[];
  wordProgress: WordProgress[];
  levelProgress: LevelProgress[];
  soundsOf: (wordId: string) => TargetSound[];
  today?: Date;
}): ChildStats {
  const { attempts, sessions, wordProgress, levelProgress, soundsOf } = input;
  const today = input.today ?? new Date();

  const bySound = {} as Record<TargetSound, number>;
  for (const sound of SOUNDS) {
    const rel = attempts.filter((a) => soundsOf(a.wordId).includes(sound));
    bySound[sound] = rel.length ? rel.filter((a) => a.result === 'correct').length / rel.length : 0;
  }

  const heard = attempts.filter((a) => a.result !== 'no_speech');
  const done = sessions.filter((s) => s.endedAt);

  const minutesByDay = new Map<string, number>();
  for (const s of done) {
    const key = dayKey(new Date(s.endedAt as string));
    minutesByDay.set(key, (minutesByDay.get(key) ?? 0) + s.durationSec / 60);
  }
  const dailyMinutes: ChildStats['dailyMinutes'] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = dayKey(d);
    dailyMinutes.push({ date: key, minutes: Math.round((minutesByDay.get(key) ?? 0) * 10) / 10 });
  }

  return {
    accuracyBySound: bySound,
    accuracyOverall: attempts.length
      ? attempts.filter((a) => a.result === 'correct').length / attempts.length
      : 0,
    avgResponseMs: heard.length
      ? Math.round(heard.reduce((n, a) => n + a.responseMs, 0) / heard.length)
      : 0,
    wordsMastered: wordProgress.filter((w) => w.mastered).length,
    currentLevel: currentLevel(levelProgress),
    minutesThisWeek: Math.round(dailyMinutes.reduce((n, d) => n + d.minutes, 0) * 10) / 10,
    dailyMinutes,
    calmTriggers: done.reduce((n, s) => n + s.calmTriggers, 0),
    sessionsCount: done.length,
  };
}
