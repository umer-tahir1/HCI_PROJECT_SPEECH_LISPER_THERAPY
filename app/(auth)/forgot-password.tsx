import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton } from '../../src/components/ui';
import {
  AUTH,
  AuthFrame,
  cleanEmail,
  Field,
  isEmail,
  Notice,
  TextLink,
} from '../../src/features/onboarding';
import { services } from '../../src/services';
import { useTheme } from '../../src/theme';

/** Sends a password reset email. */
export default function ForgotPassword() {
  const router = useRouter();
  const { spacing } = useTheme();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [tip, setTip] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    if (!isEmail(email)) return setTip(AUTH.needEmail);
    setTip(null);
    setBusy(true);
    try {
      await services.auth.resetPassword(cleanEmail(email));
      setSent(true);
    } catch (e) {
      setTip(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const back = () =>
    router.canGoBack() ? router.back() : router.replace('/(auth)/sign-in' as Href);

  return (
    <AuthFrame title={AUTH.forgotTitle} intro={AUTH.forgotIntro}>
      <View style={{ gap: spacing(4) }}>
        {sent ? (
          <Notice kind="info">{AUTH.linkSent}</Notice>
        ) : (
          <>
            <Field
              label={AUTH.emailLabel}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="send"
              onSubmitEditing={submit}
            />
            {tip ? <Notice kind="tip">{tip}</Notice> : null}
            <BigButton
              label={busy ? 'One moment…' : AUTH.sendLink}
              size="md"
              disabled={busy}
              onPress={submit}
              accessibilityLabel={AUTH.sendLink}
            />
          </>
        )}
        <TextLink label={AUTH.backToSignIn} onPress={back} />
      </View>
    </AuthFrame>
  );
}
