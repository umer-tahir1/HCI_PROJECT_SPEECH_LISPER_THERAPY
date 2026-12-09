import { Text, View } from 'react-native';
import type { SproutGrowthProps } from '../../types';

// Placeholder body: Phase 2 fills this in. Props are a frozen contract.
export function SproutGrowth(props: SproutGrowthProps) {
  return (
    <View accessibilityLabel={`Sprout growth stage ${props.stage} of 5`} style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 48 + props.stage * 12 }}>🌱</Text>
    </View>
  );
}
