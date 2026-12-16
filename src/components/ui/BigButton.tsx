import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { BigButtonProps } from '../../types';
import { tapFeel } from './feedback';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** The app's main button. It squishes a little when pressed and gives a light tap in the hand. */
export function BigButton({
  label,
  icon,
  onPress,
  variant = 'primary',
  size = 'lg',
  disabled,
  accessibilityLabel,
}: BigButtonProps) {
  const { colors, font, radius, spacing, touch, motion } = useTheme();
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const minHeight = size === 'md' ? touch.min : size === 'lg' ? touch.child : touch.child + 16;
  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'secondary'
        ? colors.secondary
        : colors.surface;
  const fg = variant === 'soft' ? colors.text : '#FFFFFF';
  const squish = (to: number) => {
    if (motion.enabled) scale.set(withSpring(to, { damping: 15, stiffness: 400 }));
  };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPressIn={() => squish(motion.reduced ? 0.98 : 0.95)}
      onPressOut={() => squish(1)}
      onPress={() => {
        tapFeel();
        onPress();
      }}
      style={[
        {
          minHeight,
          minWidth: touch.min,
          paddingHorizontal: size === 'md' ? spacing(4) : spacing(6),
          borderRadius: radius.lg,
          backgroundColor: bg,
          borderWidth: variant === 'soft' ? 2 : 0,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: spacing(2),
          opacity: disabled ? 0.5 : 1,
          // A soft shadow under the coloured buttons makes them look pressable.
          shadowColor: '#000',
          shadowOpacity: variant === 'soft' ? 0 : 0.15,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 3 },
          elevation: variant === 'soft' || disabled ? 0 : 3,
        },
        pressStyle,
      ]}
    >
      {icon ? <View>{icon}</View> : null}
      {label ? (
        // One line only: with large phone text the label shrinks a little instead of
        // breaking in the middle of a word.
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
          style={{ flexShrink: 1, color: fg, fontFamily: font.heading, fontSize: font.size.lg }}
        >
          {label}
        </Text>
      ) : null}
    </AnimatedPressable>
  );
}
