import { useEffect } from 'react';
import { Image, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { MascotProps } from '../../types';

const SPROUT = require('../../../assets/rewards/sprout0.png');

/** A little picture next to Sprout that shows the mood (not colour alone). */
const BADGE: Partial<Record<MascotProps['mood'], number>> = {
  happy: require('../../../assets/rewards/sparkles.png'),
  cheer: require('../../../assets/rewards/party.png'),
  thinking: require('../../../assets/rewards/thought.png'),
  calm: require('../../../assets/rewards/heart.png'),
  sleepy: require('../../../assets/rewards/zzz.png'),
};

const LABEL: Record<MascotProps['mood'], string> = {
  idle: 'Sprout',
  happy: 'Sprout is happy',
  cheer: 'Sprout is cheering',
  thinking: 'Sprout is thinking',
  calm: 'Sprout is calm',
  sleepy: 'Sprout is sleepy',
};

/**
 * Sprout, the seedling friend. Each mood has its own small movement:
 * idle sways, happy bobs, cheer jumps, thinking tilts, calm breathes slowly, sleepy droops.
 * With reduced motion the moves are slower and smaller; with motion off Sprout stands still.
 */
export function Mascot({ mood, size = 96 }: MascotProps) {
  const { motion } = useTheme();
  const y = useSharedValue(0);
  const rot = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    cancelAnimation(y);
    cancelAnimation(rot);
    cancelAnimation(scale);
    y.value = 0;
    rot.value = 0;
    scale.value = 1;
    if (!motion.enabled) return;
    const k = motion.reduced ? 0.5 : 1; // smaller moves
    const slow = motion.reduced ? 1.6 : 1; // and slower ones
    const ease = Easing.inOut(Easing.sin);
    const loop = (a: number, b: number, ms: number) =>
      withRepeat(
        withSequence(
          withTiming(a, { duration: ms * slow, easing: ease }),
          withTiming(b, { duration: ms * slow, easing: ease }),
        ),
        -1,
        true,
      );
    switch (mood) {
      case 'idle':
        rot.value = loop(-4 * k, 4 * k, 1400);
        break;
      case 'happy':
        y.value = loop(-size * 0.06 * k, 0, 600);
        break;
      case 'cheer':
        y.value = withRepeat(
          withSequence(
            withTiming(-size * 0.18 * k, { duration: 260 * slow, easing: Easing.out(Easing.quad) }),
            withSpring(0, { damping: 6 }),
          ),
          motion.reduced ? 2 : 4,
          false,
        );
        rot.value = loop(-6 * k, 6 * k, 260);
        break;
      case 'thinking':
        rot.value = withTiming(-10 * k, { duration: 500 });
        y.value = loop(-size * 0.03 * k, 0, 1000);
        break;
      case 'calm':
        scale.value = loop(1 + 0.06 * k, 1, 2400);
        break;
      case 'sleepy':
        rot.value = withTiming(12 * k, { duration: 1200 });
        scale.value = loop(0.97, 1, 2000);
        break;
    }
  }, [mood, size, motion.enabled, motion.reduced, y, rot, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: `${rot.value}deg` }, { scale: scale.value }],
  }));

  const badge = BADGE[mood];
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={LABEL[mood]}
      style={{ width: size * 1.25, height: size, alignItems: 'center', justifyContent: 'flex-end' }}
    >
      <Animated.View style={style}>
        <Image source={SPROUT} style={{ width: size, height: size }} resizeMode="contain" />
      </Animated.View>
      {badge !== undefined ? (
        <Image
          source={badge}
          resizeMode="contain"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: size * 0.42,
            height: size * 0.42,
          }}
        />
      ) : null}
    </View>
  );
}
