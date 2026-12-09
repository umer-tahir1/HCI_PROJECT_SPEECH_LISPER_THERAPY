import { View } from 'react-native';
import { useTheme } from '../../theme';
import type { ProgressDotsProps } from '../../types';

export function ProgressDots({ total, current }: ProgressDotsProps) {
  const { colors, spacing } = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${Math.min(current + 1, total)} of ${total}`}
      accessibilityValue={{ min: 0, max: total, now: Math.min(current + 1, total) }}
      style={{ flexDirection: 'row', gap: spacing(2), justifyContent: 'center' }}
    >
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={{
            width: spacing(i === current ? 5 : 3),
            height: spacing(3),
            borderRadius: spacing(2),
            backgroundColor: i <= current ? colors.primary : colors.border,
          }}
        />
      ))}
    </View>
  );
}
