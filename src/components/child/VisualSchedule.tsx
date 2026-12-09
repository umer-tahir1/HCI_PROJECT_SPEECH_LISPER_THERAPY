import { Text, View } from 'react-native';
import type { VisualScheduleProps } from '../../types';

// Placeholder body: Phase 2 fills this in. Props are a frozen contract.
export function VisualSchedule(props: VisualScheduleProps) {
  return (
    <View accessibilityLabel={`Schedule step ${props.current + 1} of ${props.steps.length}`} style={{ flexDirection: 'row', gap: 8 }}>
      {props.steps.map((s, i) => (
        <Text key={s}>{i === props.current ? `[${s}]` : s}</Text>
      ))}
    </View>
  );
}
