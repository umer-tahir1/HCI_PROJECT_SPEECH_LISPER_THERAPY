import { type Href, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { type TextInputInstance, View } from 'react-native';
import { BigButton } from '../../src/components/ui';
import {
  AUTH,
  AuthFrame,
  checkSignUp,
  cleanEmail,
  Field,
  Notice,
  TextLink,
  useAfterAuth,
} from '../../src/features/onboarding';
import { services } from '../../src/services';
import { useTheme } from '../../src/theme';

/** A new grown-up makes an account. Then onboarding sets up the child. */
export default function SignUp() {
  const router = useRouter();
  const afterAuth = useAfterAuth();
  const { spacing } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const [busy, setBusy] = useState(false);
  const [tip, setTip] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState(false);

  const submit = async () => {
    const problem = checkSignUp(name, email, password);
    setTip(problem);
    if (problem) return;
    setBusy(true);
    try {
      await services.auth.signUp(cleanEmail(email), password, name.trim());
      // With email confirmation switched on, there is no login until the link is tapped.
      if (await services.auth.getUserId()) await afterAuth();
      else setConfirmSent(true);
    } catch (e) {
      setTip(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const toSignIn = () => router.replace('/(auth)/sign-in' as Href);

  return (
    <AuthFrame title={AUTH.signUpTitle} intro={AUTH.signUpIntro}>
      {confirmSent ? (
        <View style={{ gap: spacing(4) }}>
          <Notice kind="info">{AUTH.checkEmail}</Notice>
          <BigButton
            label={AUTH.signIn}
            size="md"
            onPress={toSignIn}
            accessibilityLabel={AUTH.signIn}
          />
        </View>
      ) : (
        <View style={{ gap: spacing(4) }}>
          <Field
            label={AUTH.nameLabel}
            onSubmitEditing={() => emailRef.current?.focus()}
            submitBehavior="submit"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
          />
          <Field
            label={AUTH.emailLabel}
            inputRef={emailRef}
            onSubmitEditing={() => passwordRef.current?.focus()}
            submitBehavior="submit"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
          />
          <Field
            label={AUTH.passwordLabel}
            inputRef={passwordRef}
            hint={AUTH.passwordHint}
            password
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={submit}
          />
          {tip ? <Notice kind="tip">{tip}</Notice> : null}
          <BigButton
            label={busy ? 'One moment…' : AUTH.createAccount}
            size="md"
            disabled={busy}
            onPress={submit}
            accessibilityLabel={AUTH.createAccount}
          />
          <TextLink label={AUTH.haveAccount} onPress={toSignIn} />
        </View>
      )}
    </AuthFrame>
  );
}
