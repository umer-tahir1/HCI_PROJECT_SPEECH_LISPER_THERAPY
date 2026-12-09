import { Text, View } from 'react-native';
import type { ProgressDotsProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function ProgressDots(props: ProgressDotsProps) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${props.current + 1} of ${props.total}`}
      style={{ flexDirection: 'row', gap: 8 }}
    >
      {Array.from({ length: props.total }, (_, i) => (
        <Text key={i}>{i <= props.current ? '●' : '○'}</Text>
      ))}
    </View>
  );
}
