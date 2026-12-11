import { create } from 'zustand';
import type { AgeBand, CategoryId, Track } from '../../types';
import {
  type OnboardingDraft,
  type OnboardingMode,
  type SensoryChoice,
  sensoryDefaults,
} from './steps';

const EMPTY: OnboardingDraft = {
  name: '',
  avatar: 'fox',
  ageBand: null,
  track: null,
  sensory: null,
  interests: [],
  baselineVolume: 0,
  parentAssistMode: false,
};

interface OnboardingState {
  mode: OnboardingMode;
  draft: OnboardingDraft;
  /** Start fresh: after sign-up ('new') or from the grown-up area ('add'). */
  start: (mode: OnboardingMode) => void;
  setName: (name: string) => void;
  setAvatar: (avatar: string) => void;
  setAgeBand: (ageBand: AgeBand) => void;
  /** Picking a track also resets the sensory choices to that track's defaults (tracks.ts). */
  setTrack: (track: Track) => void;
  setSensory: (patch: Partial<SensoryChoice>) => void;
  toggleInterest: (id: CategoryId) => void;
  setCalibration: (baselineVolume: number, parentAssistMode: boolean) => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  mode: 'new',
  draft: EMPTY,
  start: (mode) => set({ mode, draft: EMPTY }),
  setName: (name) => set((s) => ({ draft: { ...s.draft, name } })),
  setAvatar: (avatar) => set((s) => ({ draft: { ...s.draft, avatar } })),
  setAgeBand: (ageBand) => set((s) => ({ draft: { ...s.draft, ageBand } })),
  setTrack: (track) =>
    set((s) => ({
      draft: {
        ...s.draft,
        track,
        sensory:
          s.draft.track === track && s.draft.sensory ? s.draft.sensory : sensoryDefaults(track),
      },
    })),
  setSensory: (patch) =>
    set((s) => ({
      draft: {
        ...s.draft,
        sensory: { ...(s.draft.sensory ?? sensoryDefaults(s.draft.track ?? 'general')), ...patch },
      },
    })),
  toggleInterest: (id) =>
    set((s) => ({
      draft: {
        ...s.draft,
        interests: s.draft.interests.includes(id)
          ? s.draft.interests.filter((x) => x !== id)
          : [...s.draft.interests, id],
      },
    })),
  setCalibration: (baselineVolume, parentAssistMode) =>
    set((s) => ({ draft: { ...s.draft, baselineVolume, parentAssistMode } })),
}));
