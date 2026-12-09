import { create } from 'zustand';
import { services } from '../services';
import type { ChildSettings } from '../types';

interface SettingsState {
  settings: ChildSettings | null;
  setSettings: (settings: ChildSettings | null) => void;
  patchSettings: (patch: Partial<ChildSettings>) => void;
  /** Read one child's settings from the service. */
  load: (childId: string) => Promise<void>;
  /** Change settings: the screen updates at once, then the change is saved. */
  update: (patch: Partial<ChildSettings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  setSettings: (settings) => set({ settings }),
  patchSettings: (patch) => {
    const cur = get().settings;
    if (cur) set({ settings: { ...cur, ...patch } });
  },
  load: async (childId) => {
    set({ settings: await services.settings.get(childId) });
  },
  update: async (patch) => {
    const cur = get().settings;
    if (!cur) return;
    set({ settings: { ...cur, ...patch } });
    set({ settings: await services.settings.update(cur.childId, patch) });
  },
}));
