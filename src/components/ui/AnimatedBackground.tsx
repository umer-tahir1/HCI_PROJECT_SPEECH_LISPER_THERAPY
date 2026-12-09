import { View } from 'react-native';
import type { AnimatedBackgroundProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function AnimatedBackground(props: AnimatedBackgroundProps) {
  void props;
  return <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} />;
}
