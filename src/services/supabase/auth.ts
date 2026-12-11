import type { SupabaseClient } from '@supabase/supabase-js';
import type { AuthService } from '../../types';
import { getSupabase } from './client';

/** Kind, plain wording for parents. No scary error text. */
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'That email or password did not match. Let us try again.';
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'This email already has an account. Try signing in instead.';
  if (m.includes('password') && (m.includes('short') || m.includes('least')))
    return 'Please choose a longer password (at least 6 characters).';
  if (m.includes('email') && m.includes('confirm'))
    return 'Please check your email and confirm your address, then sign in.';
  if (m.includes('network') || m.includes('fetch'))
    return 'We could not reach the internet. Please check your connection and try again.';
  if (m.includes('rate limit') || m.includes('too many'))
    return 'Too many tries. Please wait a minute and try again.';
  return 'Something did not work. Please try again.';
}

export function createAuthService(getClient: () => SupabaseClient = getSupabase): AuthService {
  const wrap = async (fn: () => Promise<{ error: { message: string } | null }>) => {
    let res;
    try {
      res = await fn();
    } catch (e) {
      throw new Error(friendlyAuthError(e instanceof Error ? e.message : 'network'));
    }
    if (res.error) throw new Error(friendlyAuthError(res.error.message));
  };

  return {
    signUp: (email, password, fullName) =>
      wrap(() =>
        getClient().auth.signUp({ email, password, options: { data: { full_name: fullName } } }),
      ),
    signIn: (email, password) =>
      wrap(() => getClient().auth.signInWithPassword({ email, password })),
    signOut: () => wrap(() => getClient().auth.signOut()),
    resetPassword: (email) => wrap(() => getClient().auth.resetPasswordForEmail(email)),

    // getSession reads the saved login from the phone, so this works in airplane mode.
    async getUserId() {
      const { data } = await getClient().auth.getSession();
      return data.session?.user.id ?? null;
    },

    onAuthChange(cb) {
      const { data } = getClient().auth.onAuthStateChange((_event, session) => {
        cb(session?.user.id ?? null);
      });
      return () => data.subscription.unsubscribe();
    },
  };
}
