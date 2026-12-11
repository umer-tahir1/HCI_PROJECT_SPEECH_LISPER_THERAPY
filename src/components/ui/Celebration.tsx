import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Confetti } from 'react-native-fast-confetti';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { CelebrationProps } from '../../types';
import { playSound, tapFeel } from './feedback';

const SPARKLES = require('../../../assets/rewards/sparkles.png');
const CONFETTI_MS = 3200;

/**
 * Confetti and a happy chime. "small" is a short sprinkle, "big" a full shower.
 * With animations off (or Reduce Motion) there is no falling confetti: a few sparkles fade in.
 */
export function Celebration({ visible, intensity, onDone }: CelebrationProps) {
  const { colors, motion } = useTheme();

  useEffect(() => {
    if (!visible) return;
    playSound(intensity === 'big' ? 'cheer' : 'success');
    tapFeel('success');
    const t = setTimeout(() => onDone?.(), CONFETTI_MS);
    return () => clearTimeout(t);
  }, [visible, intensity, onDone]);

  if (!visible) return null;

  if (!motion.enabled || motion.reduced) {
    // Sparkles at the screen edges, where they never cover words.
    const spots = [
      { top: '22%', left: 8, size: 48 },
      { top: '40%', right: 8, size: intensity === 'big' ? 64 : 48 },
      ...(intensity === 'big' ? [{ top: '62%', left: 12, size: 40 }] : []),
    ] as const;
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {spots.map((spot, i) => (
          <Animated.View
            key={i}
            entering={motion.enabled ? FadeIn.delay(i * 250).duration(600) : undefined}
            exiting={motion.enabled ? FadeOut.duration(600) : undefined}
            style={{ position: 'absolute', ...spot, opacity: 0.85 }}
          >
            <Image source={SPARKLES} style={{ width: spot.size, height: spot.size }} />
          </Animated.View>
        ))}
      </View>
    );
  }

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Confetti
        count={intensity === 'big' ? 160 : 60}
        colors={[colors.primary, colors.secondary, colors.accent, colors.success, colors.gentle]}
        autoplay
        fadeOutOnEnd
        reduceMotion="system"
      />
    </View>
  );
}
