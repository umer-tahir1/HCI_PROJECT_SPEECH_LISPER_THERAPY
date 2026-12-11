import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { BigButtonProps } from '../../types';

export function BigButton({
  label,
  icon,
  onPress,
  variant = 'primary',
  size = 'lg',
  disabled,
  accessibilityLabel,
}: BigButtonProps) {
  const { colors, font, radius, spacing, touch } = useTheme();
  const minHeight = size === 'md' ? touch.min : size === 'lg' ? touch.child : touch.child + 16;
  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'secondary'
        ? colors.secondary
        : colors.surface;
  const fg = variant === 'soft' ? colors.text : '#FFFFFF';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight,
        minWidth: touch.min,
        paddingHorizontal: spacing(6),
        borderRadius: radius.lg,
        backgroundColor: bg,
        borderWidth: variant === 'soft' ? 2 : 0,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: spacing(2),
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
      })}
    >
      {icon ? <View>{icon}</View> : null}
      {label ? (
        <Text style={{ color: fg, fontFamily: font.heading, fontSize: font.size.lg }}>{label}</Text>
      ) : null}
    </Pressable>
  );
}
