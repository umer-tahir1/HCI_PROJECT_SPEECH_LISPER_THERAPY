import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { SproutGrowthProps } from '../../types';
import { SPROUT_IMAGES } from './images';
import { useShortScreen } from './useShortScreen';

const STAGE_NAMES = [
  'a tiny seedling',
  'a little sprout',
  'a plant',
  'a tulip',
  'a sunflower',
  'in full bloom',
];

/**
 * The child's plant. It grows as the child masters words. With `animateTo`, it shows the
 * old stage first and then grows to the new one (the Reward screen uses this).
 */
export function SproutGrowth({ stage, animateTo }: SproutGrowthProps) {
  const { colors, motion, spacing } = useTheme();
  const scale = useShortScreen() ? 0.5 : 1;
  const target = Math.max(0, Math.min(5, animateTo ?? stage));
  const [shown, setShown] = useState(motion.enabled ? stage : target);

  useEffect(() => {
    if (shown === target) return;
    const t = setTimeout(() => setShown(target), motion.enabled ? 900 : 0);
    return () => clearTimeout(t);
  }, [shown, target, motion.enabled]);

  const size = (96 + shown * 10) * scale;
  const grew = shown !== stage;
  const entering =
    !motion.enabled || !grew
      ? undefined
      : motion.reduced
        ? FadeIn.duration(500)
        : ZoomIn.springify();

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Your sprout is ${STAGE_NAMES[shown]}${grew ? ', it grew!' : ''}`}
      style={{ alignItems: 'center', gap: spacing(2) }}
    >
      <View style={{ height: (96 + 5 * 10) * scale, justifyContent: 'flex-end' }}>
        <Animated.Image
          key={shown}
          entering={entering}
          source={SPROUT_IMAGES[shown]}
          style={{ width: size, height: size }}
          resizeMode="contain"
        />
      </View>
      {/* 6 small steps: how far the sprout has grown. */}
      <View style={{ flexDirection: 'row', gap: spacing(1) }}>
        {SPROUT_IMAGES.map((_, i) => (
          <View
            key={i}
            style={{
              width: spacing(3),
              height: spacing(3),
              borderRadius: spacing(2),
              backgroundColor: i <= shown ? colors.success : colors.border,
            }}
          />
        ))}
      </View>
    </View>
  );
}
