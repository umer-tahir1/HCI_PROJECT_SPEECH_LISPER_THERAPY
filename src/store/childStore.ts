import { create } from 'zustand';
import type { Child } from '../types';

interface ChildState {
  children: Child[];
  activeChildId: string | null;
  activeChild: Child | null;
  setChildren: (children: Child[]) => void;
  setActiveChild: (id: string | null) => void;
}

export const useChildStore = create<ChildState>((set, get) => ({
  children: [],
  activeChildId: null,
  activeChild: null,
  setChildren: (children) => {
    const id = get().activeChildId ?? children[0]?.id ?? null;
    set({ children, activeChildId: id, activeChild: children.find((c) => c.id === id) ?? null });
  },
  setActiveChild: (id) =>
    set({ activeChildId: id, activeChild: get().children.find((c) => c.id === id) ?? null }),
}));
