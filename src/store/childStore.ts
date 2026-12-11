import { create } from 'zustand';
import { services } from '../services';
import { createMmkvKV } from '../services/local/kv';
import type { Child } from '../types';

const ACTIVE_KEY = 'activeChildId';
let prefs: ReturnType<typeof createMmkvKV> | null = null;
const prefsKv = () => (prefs ??= createMmkvKV('soundsprout-prefs'));

interface ChildState {
  children: Child[];
  activeChildId: string | null;
  activeChild: Child | null;
  loaded: boolean; // true once the child list has been read at least once
  setChildren: (children: Child[]) => void;
  setActiveChild: (id: string | null) => void;
  /** Read children from the service and pick the active one (the last used, else the first). */
  load: () => Promise<void>;
  /** Forget everything (sign-out). */
  clear: () => void;
}

export const useChildStore = create<ChildState>((set, get) => ({
  children: [],
  activeChildId: null,
  activeChild: null,
  loaded: false,
  setChildren: (children) => {
    const wanted = get().activeChildId ?? prefsKv().getJSON<string | null>(ACTIVE_KEY, null);
    const id = children.some((c) => c.id === wanted) ? wanted : (children[0]?.id ?? null);
    set({ children, activeChildId: id, activeChild: children.find((c) => c.id === id) ?? null });
  },
  setActiveChild: (id) => {
    prefsKv().setJSON(ACTIVE_KEY, id);
    set({ activeChildId: id, activeChild: get().children.find((c) => c.id === id) ?? null });
  },
  load: async () => {
    try {
      get().setChildren(await services.children.list());
    } catch {
      get().setChildren([]);
    }
    set({ loaded: true });
  },
  clear: () => set({ children: [], activeChildId: null, activeChild: null, loaded: false }),
}));
