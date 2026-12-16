import { type Href, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Image, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SPROUT_IMAGES } from '../../src/components/child/images';
import { ONBOARDING } from '../../src/features/onboarding';
import { useTheme } from '../../src/theme';

const SHOW_MS = 2200;

/** The app's name and Sprout for a moment, then Welcome. */
export default function Splash() {
  const router = useRouter();
  const { colors, font, spacing, motion } = useTheme();

  useEffect(() => {
    const t = setTimeout(() => router.replace('/(onboarding)/welcome' as Href), SHOW_MS);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{ alignItems: 'center', gap: spacing(3) }}
        accessible
        accessibilityLabel="SoundSprout"
      >
        <Animated.View entering={motion.enabled ? ZoomIn.springify().damping(12) : undefined}>
          <Image
            source={SPROUT_IMAGES[0]}
            style={{ width: 160, height: 160 }}
            resizeMode="contain"
            accessible={false}
          />
        </Animated.View>
        <Animated.View
          entering={motion.enabled ? FadeIn.delay(400).duration(600) : undefined}
          style={{ alignItems: 'center' }}
        >
          <Text
            style={{
              fontFamily: font.heading,
              fontSize: font.size.xxl,
              lineHeight: font.size.xxl * 1.25,
              color: colors.primary,
            }}
          >
            SoundSprout
          </Text>
          <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.textMuted }}>
            {ONBOARDING.splash.tagline}
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
