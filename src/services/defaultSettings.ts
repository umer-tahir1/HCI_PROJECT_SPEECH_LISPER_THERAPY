import { TRACKS } from '../config/tracks';
import type { ChildSettings, Track } from '../types';

/** Starting settings for a child, taken from the track defaults (master plan §4.2). */
export function defaultSettingsForTrack(track: Track): Omit<ChildSettings, 'childId'> {
  const t = TRACKS[track];
  return {
    soundOn: true,
    musicOn: track === 'lisp' || track === 'general',
    animationLevel: t.defaultAnimationLevel,
    visualIntensity: t.defaultVisualIntensity,
    ttsRate: t.defaultTtsRate,
    voice: 'female',
    adaptiveEnabled: true,
    calmModeEnabled: true,
    parentAssistMode: false,
    allowOnlineSpeech: false,
    baselineVolume: 0,
  };
}
