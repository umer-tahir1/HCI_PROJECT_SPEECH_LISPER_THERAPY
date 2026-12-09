import { Text, View } from 'react-native';
import type { MouthGuideProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function MouthGuide(props: MouthGuideProps) {
  return (
    <View accessibilityLabel={`Mouth guide for ${props.sound}`} style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: props.size ?? 64 }}>👄</Text>
    </View>
  );
}
