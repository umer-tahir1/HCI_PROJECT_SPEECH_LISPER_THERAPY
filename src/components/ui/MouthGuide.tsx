import { useEffect } from 'react';
import { Image, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { MouthGuideProps, TargetSound } from '../../types';

/**
 * How to make each sound, as a picture plus a friend:
 * s = teeth together like a hissing snake, z = teeth together like a buzzing bee,
 * th = the tongue peeks out between the teeth.
 */
const GUIDE: Record<TargetSound, { face: number; friend: number; tip: string; label: string }> = {
  s: {
    face: require('../../../assets/rewards/teeth.png'),
    friend: require('../../../assets/rewards/snake.png'),
    tip: 'sss',
    label: 'For s: teeth together, tongue behind them, hiss like a snake',
  },
  z: {
    face: require('../../../assets/rewards/teeth.png'),
    friend: require('../../../assets/rewards/bee.png'),
    tip: 'zzz',
    label: 'For z: teeth together, tongue behind them, buzz like a bee',
  },
  th: {
    face: require('../../../assets/rewards/tongue.png'),
    friend: require('../../../assets/rewards/tongue.png'),
    tip: 'th',
    label: 'For th: let your tongue peek out between your teeth',
  },
};

export function MouthGuide({ sound, playing, size = 64 }: MouthGuideProps) {
  const { colors, font, motion } = useTheme();
  const g = GUIDE[sound];
  const pulse = useSharedValue(1);

  useEffect(() => {
    cancelAnimation(pulse);
    pulse.value = 1;
    if (!playing || !motion.enabled) return;
    const ms = motion.reduced ? 1100 : 700;
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: ms, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: ms, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
    );
  }, [playing, motion.enabled, motion.reduced, pulse]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={g.label}
      style={{ width: size * 1.3, alignItems: 'center' }}
    >
      <Animated.View style={style}>
        <Image source={g.face} style={{ width: size, height: size }} resizeMode="contain" />
      </Animated.View>
      {sound !== 'th' ? (
        <Image
          source={g.friend}
          resizeMode="contain"
          style={{
            position: 'absolute',
            right: 0,
            bottom: size * 0.2,
            width: size * 0.45,
            height: size * 0.45,
          }}
        />
      ) : null}
      <Text
        style={{
          fontFamily: font.heading,
          fontSize: Math.max(14, size * 0.28),
          color: colors.primary,
        }}
      >
        {g.tip}
      </Text>
    </View>
  );
}
