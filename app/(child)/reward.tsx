import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { BigButton, ScreenContainer } from '../../src/components/ui';
import { getWord } from '../../src/content';
import { useSessionStore } from '../../src/store/sessionStore';
import { useTheme } from '../../src/theme';

// PLACEHOLDER (Phase 1). Phase 2 builds the real Reward screen (StarBurst, stickers, Sprout).
export default function Reward() {
  const router = useRouter();
  const { colors, font, spacing } = useTheme();
  const summary = useSessionStore((s) => s.lastSummary);

  const line = (text: string) => (
    <Text style={{ fontFamily: font.body, fontSize: font.size.lg, color: colors.text }}>
      {text}
    </Text>
  );

  return (
    <ScreenContainer background="celebrate">
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing(3) }}>
        <Text
          accessibilityRole="header"
          style={{ fontFamily: font.heading, fontSize: font.size.xxl, color: colors.text }}
        >
          Great job!
        </Text>
        {summary ? (
          <>
            <Text accessibilityLabel={`${summary.starsEarned} of 3 stars`} style={{ fontSize: 56 }}>
              {'⭐'.repeat(summary.starsEarned) || '🌱'}
            </Text>
            {line(`Words practised: ${summary.wordsPracticed}`)}
            {line(`Got it: ${summary.correct}`)}
            {summary.newlyMastered.length > 0
              ? line(
                  `New stickers: ${summary.newlyMastered.map((id) => getWord(id).word).join(', ')}`,
                )
              : null}
            {summary.levelUnlocked ? line(`Level ${summary.levelUnlocked} is open!`) : null}
          </>
        ) : (
          line('See you next time!')
        )}
      </View>
      <View style={{ paddingBottom: spacing(6) }}>
        <BigButton
          label="Home"
          size="xl"
          onPress={() => router.replace('/(child)/home')}
          accessibilityLabel="Back to home"
        />
      </View>
    </ScreenContainer>
  );
}
