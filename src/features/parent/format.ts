import type { ChildStats, TargetSound } from '../../types';

/** 0.734 -> "73%". */
export function percent(fraction: number): string {
  return `${Math.round(Math.max(0, Math.min(1, fraction)) * 100)}%`;
}

/** 2340 ms -> "2.3 s"; 0 -> "-" (no answers yet). */
export function seconds(ms: number): string {
  return ms > 0 ? `${(ms / 1000).toFixed(1)} s` : '-';
}

/** Whole minutes, at least "<1" when there was some practice. */
export function minutes(n: number): string {
  if (n <= 0) return '0';
  return n < 1 ? '<1' : String(Math.round(n));
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "2026-12-11" -> "Fri" (read as a local date, so the label matches the day it was played). */
export function dayLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return DAYS[new Date(y, m - 1, d).getDay()];
}

/** Bars for the minutes chart, oldest day first. */
export function minutesBars(daily: ChildStats['dailyMinutes']): { value: number; label: string }[] {
  return daily.map((d) => ({ value: Math.round(d.minutes * 10) / 10, label: dayLabel(d.date) }));
}

/** A tidy top for the chart's scale: 5, 10, 15, 20, 30, 45, 60 ... */
export function chartMax(values: number[]): number {
  const top = Math.max(0, ...values);
  for (const step of [5, 10, 15, 20, 30, 45, 60]) if (top <= step) return step;
  return Math.ceil(top / 30) * 30;
}

/** Sections for the chart scale, so every step is a whole number (10 -> 5 steps of 2). */
export function chartSections(max: number): number {
  for (const n of [5, 4, 3]) if (max % n === 0 && max / n >= 1) return n;
  return 3;
}

/** Sounds the child has practised at least once (the others have no score yet). */
export function practisedSounds(
  words: { wordId: string; attempts: number }[],
  soundsOf: (wordId: string) => TargetSound[],
): Set<TargetSound> {
  const out = new Set<TargetSound>();
  for (const w of words) if (w.attempts > 0) soundsOf(w.wordId).forEach((s) => out.add(s));
  return out;
}

/** One sentence a parent can read at a glance. Never alarming. */
export function headline(stats: ChildStats): string {
  if (stats.sessionsCount === 0) return 'No practice yet. Start with a short session together.';
  const mins = minutes(stats.minutesThisWeek);
  return `${stats.sessionsCount} ${stats.sessionsCount === 1 ? 'session' : 'sessions'} so far, ${mins} ${mins === '1' ? 'minute' : 'minutes'} this week.`;
}
