import { Text, View } from 'react-native';
import type { MascotProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function Mascot(props: MascotProps) {
  return (
    <View accessibilityLabel={`Sprout is ${props.mood}`} style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: props.size ?? 96 }}>🌱</Text>
    </View>
  );
}
