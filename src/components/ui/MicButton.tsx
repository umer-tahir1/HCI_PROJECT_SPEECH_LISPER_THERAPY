import { useEffect, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { MicButtonProps } from '../../types';
import { tapFeel } from './feedback';

// expo-speech-recognition volume scale is roughly -2..10.
function normalise(v: number): number {
  return Math.max(0, Math.min(1, (v + 2) / 12));
}

export function MicButton({ listening, volume, disabled, onPress }: MicButtonProps) {
  const { colors, touch, motion } = useTheme();
  const base = Math.max(touch.child, 88);
  const [ring] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const target = listening ? normalise(volume) : 0;
    if (!motion.enabled) {
      ring.setValue(target);
      return;
    }
    Animated.spring(ring, { toValue: target, useNativeDriver: true, bounciness: 4 }).start();
  }, [listening, volume, motion.enabled, ring]);

  // When the mic is ready, a faint ring breathes slowly to say "tap me".
  const [invite] = useState(() => new Animated.Value(0));
  const ready = !listening && !disabled && motion.enabled;
  useEffect(() => {
    if (!ready) {
      invite.setValue(0);
      return;
    }
    const ms = motion.reduced ? 1600 : 1000;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(invite, { toValue: 1, duration: ms, useNativeDriver: true }),
        Animated.timing(invite, { toValue: 0, duration: ms, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [ready, motion.reduced, invite]);
  const inviteScale = invite.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] });

  const scale = ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] });
  const size = base + 24;
  return (
    <View
      style={{
        width: size * 1.5,
        height: size * 1.5,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          width: base,
          height: base,
          borderRadius: base / 2,
          borderWidth: 4,
          borderColor: colors.primary,
          opacity: ready ? 0.35 : 0,
          transform: [{ scale: inviteScale }],
        }}
      />
      {/* Volume ring: grows with how loud the child is. */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.calm,
          opacity: listening ? 0.7 : 0,
          transform: [{ scale }],
        }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={listening ? 'Listening. Tap to stop' : 'Tap to talk'}
        accessibilityState={{ disabled: !!disabled, busy: listening }}
        disabled={disabled}
        onPress={() => {
          tapFeel();
          onPress();
        }}
        style={{
          width: base,
          height: base,
          borderRadius: base / 2,
          backgroundColor: listening ? colors.success : colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <Text style={{ fontSize: base / 2 }}>🎤</Text>
      </Pressable>
    </View>
  );
}
