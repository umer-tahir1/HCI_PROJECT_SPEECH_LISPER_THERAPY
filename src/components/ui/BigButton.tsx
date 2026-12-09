import { Pressable, Text } from 'react-native';
import type { BigButtonProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function BigButton(props: BigButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ disabled: !!props.disabled }}
      disabled={props.disabled}
      onPress={props.onPress}
      style={{ minHeight: 64, minWidth: 64, alignItems: 'center', justifyContent: 'center' }}
    >
      {props.icon}
      {props.label ? <Text>{props.label}</Text> : null}
    </Pressable>
  );
}
