import { AUTH } from '../src/features/onboarding/strings';
import { checkSignIn, checkSignUp, cleanEmail, isEmail } from '../src/features/onboarding/validate';

describe('auth form checks', () => {
  it('accepts a normal email and trims it', () => {
    expect(isEmail(' Sara@Example.com ')).toBe(true);
    expect(cleanEmail(' Sara@Example.com ')).toBe('sara@example.com');
  });

  it('rejects emails without a domain', () => {
    expect(isEmail('sara@example')).toBe(false);
    expect(isEmail('sara example.com')).toBe(false);
  });

  it('sign-up asks for the first missing thing, kindly', () => {
    expect(checkSignUp('', 'a@b.co', 'secret')).toBe(AUTH.needName);
    expect(checkSignUp('Sara', 'a@b', 'secret')).toBe(AUTH.needEmail);
    expect(checkSignUp('Sara', 'a@b.co', 'abc')).toBe(AUTH.needPassword);
    expect(checkSignUp('Sara', 'a@b.co', 'secret')).toBeNull();
  });

  it('sign-in needs an email and a password', () => {
    expect(checkSignIn('a@b.co', '')).toBe(AUTH.needSignInPassword);
    expect(checkSignIn('a@b.co', 'x')).toBeNull();
  });

  it('never uses scary words', () => {
    for (const text of Object.values(AUTH)) expect(text).not.toMatch(/error|invalid|wrong|fail/i);
  });
});
