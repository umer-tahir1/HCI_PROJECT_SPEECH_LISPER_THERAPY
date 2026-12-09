import { Pressable, Text, View } from 'react-native';
import type { ParentalGateProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function ParentalGate(props: ParentalGateProps) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Grown-ups only</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Continue" onPress={props.onPass}>
        <Text>Continue</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={props.onCancel}>
        <Text>Back</Text>
      </Pressable>
    </View>
  );
}
