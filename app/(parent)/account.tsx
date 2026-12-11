import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton, ScreenContainer } from '../../src/components/ui';
import {
  BodyText,
  ConfirmCard,
  Disclaimer,
  ParentHeader,
  Section,
} from '../../src/features/parent';
import { services } from '../../src/services';
import { useTheme } from '../../src/theme';

/** Sign out, privacy and the disclaimer. */
export default function Account() {
  const router = useRouter();
  const { spacing } = useTheme();
  const [confirm, setConfirm] = useState(false);

  return (
    <ScreenContainer scroll>
      <View style={{ gap: spacing(4), paddingBottom: spacing(6) }}>
        <ParentHeader title="Account" />
        <Section title="Privacy">
          <BodyText>
            Your child&apos;s voice never leaves this phone. Only scores and which words were
            practised are saved to your account. No recordings, no transcripts.
          </BodyText>
        </Section>
        <Section title="About SoundSprout">
          <Disclaimer />
          <BodyText muted>Pictures: Microsoft Fluent Emoji (MIT license).</BodyText>
        </Section>
        <Section title="Sign out">
          {confirm ? (
            <ConfirmCard
              message="Sign out of SoundSprout on this phone? Practice saved to your account stays."
              confirmLabel="Yes, sign out"
              onConfirm={async () => {
                await services.auth.signOut();
                router.replace('/');
              }}
              onCancel={() => setConfirm(false)}
            />
          ) : (
            <BigButton
              label="Sign out"
              size="md"
              variant="soft"
              onPress={() => setConfirm(true)}
              accessibilityLabel="Sign out"
            />
          )}
        </Section>
      </View>
    </ScreenContainer>
  );
}
