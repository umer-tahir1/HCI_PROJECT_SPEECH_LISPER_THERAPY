import type { Attempt, Child, ChildSettings, LevelProgress, WordProgress } from '../../types';
import type { SessionRecord } from '../local/types';

// App objects (camelCase) <-> database rows (snake_case).
// There is intentionally NO audio or transcript column anywhere.

type Row = Record<string, unknown>;

export const childToRow = (c: Child): Row => ({
  id: c.id,
  parent_id: c.parentId,
  name: c.name,
  avatar: c.avatar,
  age_band: c.ageBand,
  track: c.track,
  interests: c.interests,
  created_at: c.createdAt,
});
export const rowToChild = (r: Row): Child => ({
  id: r.id as string,
  parentId: r.parent_id as string,
  name: r.name as string,
  avatar: r.avatar as string,
  ageBand: r.age_band as Child['ageBand'],
  track: r.track as Child['track'],
  interests: (r.interests as Child['interests']) ?? [],
  createdAt: r.created_at as string,
});

export const settingsToRow = (s: ChildSettings): Row => ({
  child_id: s.childId,
  sound_on: s.soundOn,
  music_on: s.musicOn,
  animation_level: s.animationLevel,
  visual_intensity: s.visualIntensity,
  tts_rate: s.ttsRate,
  voice: s.voice,
  adaptive_enabled: s.adaptiveEnabled,
  calm_mode_enabled: s.calmModeEnabled,
  parent_assist_mode: s.parentAssistMode,
  allow_online_speech: s.allowOnlineSpeech,
  baseline_volume: s.baselineVolume,
});
export const rowToSettings = (r: Row): ChildSettings => ({
  childId: r.child_id as string,
  soundOn: r.sound_on as boolean,
  musicOn: r.music_on as boolean,
  animationLevel: r.animation_level as ChildSettings['animationLevel'],
  visualIntensity: r.visual_intensity as ChildSettings['visualIntensity'],
  ttsRate: Number(r.tts_rate),
  voice: r.voice as ChildSettings['voice'],
  adaptiveEnabled: r.adaptive_enabled as boolean,
  calmModeEnabled: r.calm_mode_enabled as boolean,
  parentAssistMode: r.parent_assist_mode as boolean,
  allowOnlineSpeech: r.allow_online_speech as boolean,
  baselineVolume: Number(r.baseline_volume),
});

export const sessionToRow = (s: SessionRecord): Row => ({
  id: s.id,
  child_id: s.childId,
  started_at: s.startedAt,
  ended_at: s.endedAt ?? null,
  words_practiced: s.wordsPracticed,
  correct: s.correct,
  close: s.close,
  stars_earned: s.starsEarned,
  calm_triggers: s.calmTriggers,
  duration_sec: s.durationSec,
});
export const rowToSession = (r: Row): SessionRecord => ({
  id: r.id as string,
  childId: r.child_id as string,
  startedAt: r.started_at as string,
  endedAt: (r.ended_at as string | null) ?? undefined,
  wordsPracticed: r.words_practiced as number,
  correct: r.correct as number,
  close: r.close as number,
  starsEarned: r.stars_earned as number,
  calmTriggers: r.calm_triggers as number,
  durationSec: r.duration_sec as number,
});

export const attemptToRow = (a: Attempt): Row => ({
  id: a.id,
  session_id: a.sessionId,
  child_id: a.childId,
  word_id: a.wordId,
  result: a.result,
  similarity: a.similarity,
  detected_issue: a.detectedIssue ?? null,
  response_ms: a.responseMs,
  attempt_no: a.attemptNo,
  created_at: a.createdAt,
});
export const rowToAttempt = (r: Row): Attempt => ({
  id: r.id as string,
  sessionId: r.session_id as string,
  childId: r.child_id as string,
  wordId: r.word_id as string,
  result: r.result as Attempt['result'],
  similarity: Number(r.similarity),
  detectedIssue: (r.detected_issue as Attempt['detectedIssue'] | null) ?? undefined,
  responseMs: r.response_ms as number,
  attemptNo: r.attempt_no as number,
  createdAt: r.created_at as string,
});

export const wordProgressToRow = (w: WordProgress): Row => ({
  child_id: w.childId,
  word_id: w.wordId,
  attempts: w.attempts,
  successes: w.successes,
  streak: w.streak,
  correct_sessions: w.correctSessions,
  mastered: w.mastered,
  last_seen: w.lastSeen,
});
export const rowToWordProgress = (r: Row): WordProgress => ({
  childId: r.child_id as string,
  wordId: r.word_id as string,
  attempts: r.attempts as number,
  successes: r.successes as number,
  streak: r.streak as number,
  correctSessions: r.correct_sessions as number,
  mastered: r.mastered as boolean,
  lastSeen: r.last_seen as string,
});

export const levelProgressToRow = (l: LevelProgress): Row => ({
  child_id: l.childId,
  level: l.level,
  stars: l.stars,
  unlocked: l.unlocked,
  completed: l.completed,
});
export const rowToLevelProgress = (r: Row): LevelProgress => ({
  childId: r.child_id as string,
  level: r.level as number,
  stars: r.stars as LevelProgress['stars'],
  unlocked: r.unlocked as boolean,
  completed: r.completed as boolean,
});
