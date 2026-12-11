import { create } from 'zustand';
import type { SessionSummary } from '../types';

interface SessionState {
  /** Read by the Reward screen after a session ends. */
  lastSummary: SessionSummary | null;
  setLastSummary: (summary: SessionSummary | null) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  lastSummary: null,
  setLastSummary: (lastSummary) => set({ lastSummary }),
}));
