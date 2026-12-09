import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { BigButton, ScreenContainer } from '../../src/components/ui';
import { useTheme } from '../../src/theme';

// PLACEHOLDER (Phase 1). Phase 2 builds Calm-Down Mode (BreathingBubble, spoken guidance).
export default function Calm() {
  const router = useRouter();
  const { colors, font, spacing } = useTheme();
  return (
    <ScreenContainer background="calm">
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing(4) }}>
        <Text style={{ fontSize: 96 }}>🫧</Text>
        <Text
          accessibilityRole="header"
          style={{ fontFamily: font.heading, fontSize: font.size.xl, color: colors.text }}
        >
          Let us take a slow breath
        </Text>
      </View>
      <View style={{ paddingBottom: spacing(6) }}>
        <BigButton
          label="I am ready"
          size="xl"
          onPress={() => router.back()}
          accessibilityLabel="I am ready"
        />
      </View>
    </ScreenContainer>
  );
}
