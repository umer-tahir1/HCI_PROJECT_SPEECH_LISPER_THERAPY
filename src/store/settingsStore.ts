import { create } from 'zustand';
import type { ChildSettings } from '../types';

interface SettingsState {
  settings: ChildSettings | null;
  setSettings: (settings: ChildSettings | null) => void;
  patchSettings: (patch: Partial<ChildSettings>) => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  setSettings: (settings) => set({ settings }),
  patchSettings: (patch) => {
    const cur = get().settings;
    if (cur) set({ settings: { ...cur, ...patch } });
  },
}));
