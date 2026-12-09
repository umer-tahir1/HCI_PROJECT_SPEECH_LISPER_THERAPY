import { create } from 'zustand';

interface AuthState {
  userId: string | null;
  ready: boolean; // true once the first auth check finished
  setUserId: (userId: string | null) => void;
  setReady: (ready: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  ready: false,
  setUserId: (userId) => set({ userId }),
  setReady: (ready) => set({ ready }),
}));
