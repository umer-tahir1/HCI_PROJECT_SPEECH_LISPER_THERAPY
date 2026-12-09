import { Pressable, Text } from 'react-native';
import type { LevelNodeProps } from '../../types';

// Placeholder body: Phase 2 fills this in. Props are a frozen contract.
export function LevelNode(props: LevelNodeProps) {
  const locked = props.progress ? !props.progress.unlocked : false;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Level ${props.level.level}, ${props.level.title}`}
      accessibilityState={{ disabled: locked }}
      disabled={locked}
      onPress={props.onPress}
      style={{ minHeight: 64, minWidth: 64, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text>{props.level.level}</Text>
    </Pressable>
  );
}
