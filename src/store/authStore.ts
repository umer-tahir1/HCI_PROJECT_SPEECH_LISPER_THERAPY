import { create } from 'zustand';
import { services } from '../services';

interface AuthState {
  userId: string | null;
  ready: boolean; // true once the first auth check finished
  setUserId: (userId: string | null) => void;
  setReady: (ready: boolean) => void;
  /** Start listening to sign-in / sign-out. Returns a function that stops listening. */
  init: () => () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  ready: false,
  setUserId: (userId) => set({ userId }),
  setReady: (ready) => set({ ready }),
  init: () => {
    services.auth
      .getUserId()
      .then((userId) => set({ userId, ready: true }))
      .catch(() => set({ ready: true })); // offline or no saved login: treat as signed out
    return services.auth.onAuthChange((userId) => set({ userId, ready: true }));
  },
}));
