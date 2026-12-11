import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { BreathingBubbleProps } from '../../types';
import { CHILD_IMAGES } from './images';

export const DEFAULT_BREATH_MS = 8000; // 4 s in, 4 s out

/**
 * A slow bubble to breathe with: it grows while breathing in and shrinks while breathing out.
 * With motion off it stays still and only the words change.
 */
export function BreathingBubble({ cycleMs = DEFAULT_BREATH_MS }: BreathingBubbleProps) {
  const { colors, font, motion, spacing } = useTheme();
  const half = cycleMs / 2;
  const scale = useSharedValue(0.6);
  const [inhale, setInhale] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setInhale((v) => !v), half);
    if (motion.enabled) {
      const ease = Easing.inOut(Easing.sin);
      scale.value = 0.6;
      scale.value = withRepeat(
        withSequence(
          withTiming(1, { duration: half, easing: ease }),
          withTiming(0.6, { duration: half, easing: ease }),
        ),
        -1,
      );
    } else {
      scale.value = 0.85;
    }
    return () => {
      clearInterval(timer);
      cancelAnimation(scale);
    };
  }, [half, motion.enabled, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const words = inhale ? 'Breathe in' : 'Breathe out';

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Breathing bubble. ${words}`}
      accessibilityLiveRegion="polite"
      style={{ width: 260, height: 260, alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: 260,
            height: 260,
            borderRadius: 130,
            backgroundColor: colors.surface,
            borderWidth: 6,
            borderColor: colors.primary,
            opacity: 0.9,
          },
          style,
        ]}
      />
      <Image source={CHILD_IMAGES.bubbles} style={{ width: 72, height: 72 }} resizeMode="contain" />
      <Text
        style={{
          marginTop: spacing(2),
          fontFamily: font.heading,
          fontSize: font.size.lg,
          color: colors.text,
        }}
      >
        {words}
      </Text>
    </View>
  );
}
