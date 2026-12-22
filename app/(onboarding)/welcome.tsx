import { type Href, useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BigButton, Mascot } from '../../src/components/ui';
import {
  ONBOARDING,
  TextLink,
  useOnboardingStore,
  useOnboardingVoice,
} from '../../src/features/onboarding';
import { useTheme } from '../../src/theme';

const W = ONBOARDING.welcome;

/** Sprout says hello and shows what the app does in three pictures. */
export default function Welcome() {
  const router = useRouter();
  const { colors, font, radius, spacing, motion } = useTheme();
  const start = useOnboardingStore((s) => s.start);
  useOnboardingVoice(W.say);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, padding: spacing(5) }}>
      {/* Scrolls when the phone uses large text, so the button never covers anything. */}
      <ScrollView
        persistentScrollbar
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          gap: spacing(5),
        }}
      >
        <View style={{ alignItems: 'center', gap: spacing(2) }}>
          <Mascot mood="happy" size={112} />
          <Text
            accessibilityRole="header"
            style={{
              fontFamily: font.heading,
              fontSize: font.size.xxl,
              lineHeight: font.size.xxl * 1.25,
              color: colors.text,
              textAlign: 'center',
            }}
          >
            {W.title}
          </Text>
          <Text
            style={{
              fontFamily: font.body,
              fontSize: font.size.md,
              color: colors.textMuted,
              textAlign: 'center',
            }}
          >
            {W.body}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: spacing(3) }}>
          {W.features.map((f, i) => (
            <Animated.View
              key={f.label}
              entering={motion.enabled ? FadeInDown.delay(300 + i * 250) : undefined}
              accessible
              accessibilityLabel={f.label}
              style={{
                flex: 1,
                alignItems: 'center',
                gap: spacing(2),
                padding: spacing(3),
                borderRadius: radius.lg,
                borderWidth: 2,
                borderColor: colors.border,
                backgroundColor: colors.surface,
              }}
            >
              <Text style={{ fontSize: 36 }}>{f.emoji}</Text>
              <Text
                style={{
                  fontFamily: font.body,
                  fontSize: font.size.sm,
                  color: colors.text,
                  textAlign: 'center',
                }}
              >
                {f.label}
              </Text>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
      <View style={{ gap: spacing(2), paddingTop: spacing(3) }}>
        <BigButton
          label={W.start}
          size="lg"
          onPress={() => {
            start('new');
            router.push('/(auth)/sign-up' as Href);
          }}
          accessibilityLabel={W.start}
        />
        <TextLink
          label={W.haveAccount}
          onPress={() => {
            start('new');
            router.push('/(auth)/sign-in' as Href);
          }}
        />
      </View>
    </SafeAreaView>
  );
}
