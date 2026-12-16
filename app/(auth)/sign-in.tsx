import { type Href, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { type TextInputInstance, View } from 'react-native';
import { BigButton } from '../../src/components/ui';
import {
  AUTH,
  AuthFrame,
  checkSignIn,
  cleanEmail,
  Field,
  Notice,
  TextLink,
  useAfterAuth,
} from '../../src/features/onboarding';
import { services } from '../../src/services';
import { useTheme } from '../../src/theme';

/** A grown-up who already has an account signs in. */
export default function SignIn() {
  const router = useRouter();
  const afterAuth = useAfterAuth();
  const { spacing } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordRef = useRef<TextInputInstance>(null);
  const [busy, setBusy] = useState(false);
  const [tip, setTip] = useState<string | null>(null);

  const submit = async () => {
    const problem = checkSignIn(email, password);
    setTip(problem);
    if (problem) return;
    setBusy(true);
    try {
      await services.auth.signIn(cleanEmail(email), password);
      await afterAuth();
    } catch (e) {
      setTip(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame title={AUTH.signInTitle} intro={AUTH.signInIntro}>
      <View style={{ gap: spacing(4) }}>
        <Field
          label={AUTH.emailLabel}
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
          password
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={submit}
        />
        {tip ? <Notice kind="tip">{tip}</Notice> : null}
        <BigButton
          label={busy ? 'One moment…' : AUTH.signIn}
          size="md"
          disabled={busy}
          onPress={submit}
          accessibilityLabel={AUTH.signIn}
        />
        <TextLink
          label={AUTH.forgotLink}
          onPress={() => router.push('/(auth)/forgot-password' as Href)}
        />
        <TextLink label={AUTH.newHere} onPress={() => router.replace('/(auth)/sign-up' as Href)} />
      </View>
    </AuthFrame>
  );
}
