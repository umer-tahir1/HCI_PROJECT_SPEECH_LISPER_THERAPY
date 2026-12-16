import { Image, Pressable, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { ChoiceTileProps } from '../../types';
import { playSound, tapFeel } from './feedback';

/**
 * A big picture tile for one choice (age, track, favourite world…). The picked tile gets a
 * thick primary border, a tinted fill and a tick, so "selected" never relies on colour alone.
 * It fills the width its parent gives it.
 */
export function ChoiceTile({ label, image, emoji, selected, onPress }: ChoiceTileProps) {
  const { colors, font, radius, spacing, touch } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={() => {
        if (!selected) playSound('tap');
        tapFeel();
        onPress();
      }}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: touch.child + 24,
        minWidth: touch.min,
        padding: spacing(3),
        gap: spacing(2),
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.lg,
        borderWidth: selected ? 4 : 2,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.calm : colors.surface,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
    >
      {image !== undefined ? (
        <Image
          source={image}
          style={{ width: 56, height: 56 }}
          resizeMode="contain"
          accessible={false}
        />
      ) : emoji ? (
        <Text style={{ fontSize: 40 }} importantForAccessibility="no">
          {emoji}
        </Text>
      ) : null}
      <Text
        numberOfLines={2}
        adjustsFontSizeToFit
        style={{
          fontFamily: font.heading,
          fontSize: font.size.md,
          lineHeight: font.size.md * 1.3,
          color: colors.text,
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
      {selected ? (
        <View
          importantForAccessibility="no"
          style={{
            position: 'absolute',
            top: spacing(2),
            right: spacing(2),
            width: 28,
            height: 28,
            borderRadius: 14,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontFamily: font.heading }}>✓</Text>
        </View>
      ) : null}
    </Pressable>
  );
}
