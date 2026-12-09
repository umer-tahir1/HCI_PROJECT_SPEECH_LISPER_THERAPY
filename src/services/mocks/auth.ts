import type { AuthService } from '../../types';
import { MOCK_USER_ID } from './data';

/** In-memory auth. Starts signed in as the mock parent so screens can be built without sign-up. */
export function createMockAuth(startSignedIn = true): AuthService {
  let userId: string | null = startSignedIn ? MOCK_USER_ID : null;
  const listeners = new Set<(id: string | null) => void>();
  const set = (id: string | null) => {
    userId = id;
    listeners.forEach((cb) => cb(id));
  };
  return {
    signUp: async () => set(MOCK_USER_ID),
    signIn: async () => set(MOCK_USER_ID),
    signOut: async () => set(null),
    resetPassword: async () => {},
    getUserId: async () => userId,
    onAuthChange(cb) {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
  };
}
