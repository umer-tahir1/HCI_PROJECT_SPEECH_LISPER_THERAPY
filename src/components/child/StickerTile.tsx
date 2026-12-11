import { Image, View } from 'react-native';
import type { StickerTileProps } from '../../types';

// Placeholder body: Phase 2 fills this in. Props are a frozen contract.
export function StickerTile(props: StickerTileProps) {
  return (
    <View accessibilityLabel={props.unlocked ? props.card.word : 'Locked sticker'} style={{ opacity: props.unlocked ? 1 : 0.3 }}>
      <Image source={props.card.image} style={{ width: 80, height: 80 }} resizeMode="contain" />
    </View>
  );
}
