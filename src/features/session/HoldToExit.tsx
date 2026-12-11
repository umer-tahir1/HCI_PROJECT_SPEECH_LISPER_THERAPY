import { useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { sessionStrings as t } from './strings';

const HOLD_MS = 1500;

/** Leaving practice needs press-and-hold, so an accidental tap never loses the session. */
export function HoldToExit({ onExit }: { onExit: () => void }) {
  const { colors, font, radius, spacing, touch, motion } = useTheme();
  const [fill] = useState(() => new Animated.Value(0));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.holdToStop}
      accessibilityHint="Press and hold for a moment to leave practice"
      delayLongPress={HOLD_MS}
      onLongPress={onExit}
      onPressIn={() => {
        if (motion.enabled) {
          Animated.timing(fill, { toValue: 1, duration: HOLD_MS, useNativeDriver: false }).start();
        }
      }}
      onPressOut={() => {
        fill.stopAnimation();
        fill.setValue(0);
      }}
      style={{
        minHeight: touch.min,
        minWidth: touch.min,
        paddingHorizontal: spacing(3),
        borderRadius: radius.lg,
        borderWidth: 2,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          backgroundColor: colors.calm,
          width: fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        }}
      />
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: font.size.lg }}>⏹️</Text>
        <Text style={{ fontFamily: font.body, fontSize: font.size.sm, color: colors.text }}>
          {t.holdToStop}
        </Text>
      </View>
    </Pressable>
  );
}
