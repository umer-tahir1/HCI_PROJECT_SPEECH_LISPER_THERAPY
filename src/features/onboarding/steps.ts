import { defaultSettingsForTrack } from '../../services/defaultSettings';
import type { AgeBand, CategoryId, Child, ChildSettings, Track } from '../../types';

/** The onboarding screens after sign-up, in order. They drive the progress dots and Next. */
export const STEPS = [
  'privacy',
  'child-name',
  'age',
  'track',
  'sensory',
  'interests',
  'calibration',
  'gate-intro',
  'ready',
] as const;
export type StepId = (typeof STEPS)[number];

/**
 * 'new' = a parent who just signed up. 'add' = a signed-in parent adding another child
 * from the grown-up area: they already read the privacy note and know the gate.
 */
export type OnboardingMode = 'new' | 'add';

export function stepsFor(mode: OnboardingMode): StepId[] {
  return mode === 'add' ? STEPS.filter((s) => s !== 'privacy' && s !== 'gate-intro') : [...STEPS];
}

export function nextStep(mode: OnboardingMode, step: StepId): StepId | null {
  const list = stepsFor(mode);
  const i = list.indexOf(step);
  return i >= 0 && i < list.length - 1 ? list[i + 1] : null;
}

export const routeFor = (step: StepId) => `/(onboarding)/${step}` as const;

export type SensoryChoice = Pick<
  ChildSettings,
  'soundOn' | 'musicOn' | 'animationLevel' | 'visualIntensity'
>;

export function sensoryDefaults(track: Track): SensoryChoice {
  const d = defaultSettingsForTrack(track);
  return {
    soundOn: d.soundOn,
    musicOn: d.musicOn,
    animationLevel: d.animationLevel,
    visualIntensity: d.visualIntensity,
  };
}

export interface OnboardingDraft {
  name: string;
  avatar: string;
  ageBand: AgeBand | null;
  track: Track | null;
  sensory: SensoryChoice | null;
  interests: CategoryId[];
  baselineVolume: number;
  /** True when the microphone was not allowed: a grown-up taps the answers instead. */
  parentAssistMode: boolean;
}

/** Turns the finished draft into what `services.children.create` needs. */
export function buildChild(draft: OnboardingDraft): {
  child: Omit<Child, 'id' | 'parentId' | 'createdAt'>;
  settings: Omit<ChildSettings, 'childId'>;
} {
  const track = draft.track ?? 'general';
  return {
    child: {
      name: draft.name.trim(),
      avatar: draft.avatar,
      ageBand: draft.ageBand ?? '1-5',
      track,
      interests: draft.interests,
    },
    settings: {
      ...defaultSettingsForTrack(track),
      ...(draft.sensory ?? sensoryDefaults(track)),
      baselineVolume: draft.baselineVolume,
      parentAssistMode: draft.parentAssistMode,
    },
  };
}
