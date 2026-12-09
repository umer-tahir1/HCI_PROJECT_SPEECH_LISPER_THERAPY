import { Image, Pressable, Text } from 'react-native';
import type { PictureCardProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function PictureCard(props: PictureCardProps) {
  return (
    <Pressable
      accessibilityRole="image"
      accessibilityLabel={props.card.word}
      onPress={props.onPress}
      disabled={!props.onPress}
      style={{ alignItems: 'center', justifyContent: 'center' }}
    >
      <Image source={props.card.image} style={{ width: 160, height: 160 }} resizeMode="contain" />
      {props.showWord ? <Text>{props.card.word}</Text> : null}
    </Pressable>
  );
}
