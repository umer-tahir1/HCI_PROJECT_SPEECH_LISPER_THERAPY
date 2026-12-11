import { Text, View } from 'react-native';
import type { StarBurstProps } from '../../types';

// Placeholder body: Phase 2 fills this in. Props are a frozen contract.
export function StarBurst(props: StarBurstProps) {
  return (
    <View accessibilityLabel={`${props.stars} of 3 stars`} style={{ flexDirection: 'row' }}>
      {[0, 1, 2].map((i) => (
        <Text key={i} style={{ fontSize: 48 }}>{i < props.stars ? '⭐' : '☆'}</Text>
      ))}
    </View>
  );
}
