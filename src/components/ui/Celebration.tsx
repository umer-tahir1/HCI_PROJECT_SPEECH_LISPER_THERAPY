import { Text, View } from 'react-native';
import type { CelebrationProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function Celebration(props: CelebrationProps) {
  if (!props.visible) return null;
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text>{props.intensity === 'big' ? '🎉' : '✨'}</Text>
    </View>
  );
}
