import { Pressable, Text } from 'react-native';
import type { ChoiceTileProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function ChoiceTile(props: ChoiceTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      accessibilityState={{ selected: props.selected }}
      onPress={props.onPress}
      style={{ minHeight: 64, minWidth: 64, alignItems: 'center', justifyContent: 'center' }}
    >
      {props.emoji ? <Text>{props.emoji}</Text> : null}
      <Text>{props.label}</Text>
    </Pressable>
  );
}
