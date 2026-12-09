import { Pressable, Text } from 'react-native';
import type { MicButtonProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function MicButton(props: MicButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.listening ? 'Listening' : 'Tap to talk'}
      disabled={props.disabled}
      onPress={props.onPress}
      style={{ width: 88, height: 88, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text>{props.listening ? '🎙️…' : '🎙️'}</Text>
    </Pressable>
  );
}
