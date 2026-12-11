import { AUTH } from './strings';

export const MIN_PASSWORD = 6;

export const cleanEmail = (email: string): string => email.trim().toLowerCase();

export function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail(email));
}

/** Checks the sign-up form. Returns a kind message for the first problem, or null if it is fine. */
export function checkSignUp(name: string, email: string, password: string): string | null {
  if (!name.trim()) return AUTH.needName;
  if (!isEmail(email)) return AUTH.needEmail;
  if (password.length < MIN_PASSWORD) return AUTH.needPassword;
  return null;
}

export function checkSignIn(email: string, password: string): string | null {
  if (!isEmail(email)) return AUTH.needEmail;
  if (!password) return AUTH.needSignInPassword;
  return null;
}
