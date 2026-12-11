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
    return (
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center' }]}>
        <Animated.View
          entering={motion.enabled ? FadeIn.duration(600) : undefined}
          exiting={motion.enabled ? FadeOut.duration(600) : undefined}
          style={{ flexDirection: 'row', gap: 48, marginTop: 64, opacity: 0.8 }}
        >
          <Image source={SPARKLES} style={{ width: 48, height: 48 }} />
          {intensity === 'big' ? (
            <Image source={SPARKLES} style={{ width: 64, height: 64 }} />
          ) : null}
          <Image source={SPARKLES} style={{ width: 48, height: 48 }} />
        </Animated.View>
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
