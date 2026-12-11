import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { AnimatedBackgroundProps } from '../../types';

type Blob = { top: `${number}%`; left: `${number}%`; size: number; color: string };

/** One soft round shape that drifts slowly. Very faint, so text contrast stays high. */
function Floating({
  blob,
  index,
  moving,
  slow,
}: {
  blob: Blob;
  index: number;
  moving: boolean;
  slow: number;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (!moving) {
      t.value = 0;
      return;
    }
    t.value = withRepeat(
      withTiming(1, { duration: (9000 + index * 2300) * slow, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [moving, slow, index, t]);
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: (t.value - 0.5) * 30 },
      { translateX: (t.value - 0.5) * (index % 2 ? 20 : -20) },
      { scale: 1 + t.value * 0.06 },
    ],
  }));
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: blob.top,
          left: blob.left,
          width: blob.size,
          height: blob.size,
          borderRadius: blob.size / 2,
          backgroundColor: blob.color,
          opacity: 0.18,
        },
        style,
      ]}
    />
  );
}

/**
 * The screen backdrop: a few faint, slowly floating circles.
 * default = playful, calm = cool blue and very slow, celebrate = more colours.
 * Still when animations are off or the phone asks for Reduce Motion.
 */
export function AnimatedBackground({ variant = 'default' }: AnimatedBackgroundProps) {
  const { colors, motion } = useTheme();
  const base = variant === 'calm' ? colors.calm : colors.background;
  const tints =
    variant === 'calm'
      ? [colors.surface, colors.primary, colors.surface]
      : variant === 'celebrate'
        ? [colors.accent, colors.secondary, colors.gentle, colors.success]
        : [colors.calm, colors.gentle, colors.accent];
  const blobs: Blob[] = [
    { top: '-6%', left: '-18%', size: 260, color: tints[0] },
    { top: '38%', left: '68%', size: 200, color: tints[1] },
    { top: '78%', left: '-10%', size: 220, color: tints[2] },
    ...(tints[3]
      ? [{ top: '12%' as const, left: '72%' as const, size: 140, color: tints[3] }]
      : []),
  ];
  const slow = variant === 'calm' || motion.reduced ? 2 : 1;
  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { backgroundColor: base, overflow: 'hidden' }]}
    >
      {blobs.map((b, i) => (
        <Floating key={i} blob={b} index={i} moving={motion.enabled} slow={slow} />
      ))}
    </View>
  );
}
