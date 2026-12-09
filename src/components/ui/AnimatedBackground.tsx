import { View } from 'react-native';
import { useTheme } from '../../theme';
import type { AnimatedBackgroundProps } from '../../types';

// Static for now. Phase 3 adds gentle animation (respecting theme.motion).
export function AnimatedBackground({ variant = 'default' }: AnimatedBackgroundProps) {
  const { colors } = useTheme();
  const color = variant === 'calm' ? colors.calm : colors.background;
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: color }}
    />
  );
}
