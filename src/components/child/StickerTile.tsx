import { Image, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { StickerTileProps } from '../../types';

export const STICKER_SIZE = 96;

/** A word the child has mastered. Not won yet: a soft shadow shape to look forward to. */
export function StickerTile({ card, unlocked }: StickerTileProps) {
  const { colors, font, radius, spacing } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={unlocked ? `${card.word} sticker` : 'Sticker not won yet'}
      style={{
        width: STICKER_SIZE + spacing(4),
        alignItems: 'center',
        paddingVertical: spacing(2),
        borderRadius: radius.md,
        borderWidth: 2,
        borderColor: unlocked ? colors.success : colors.border,
        backgroundColor: unlocked ? colors.surface : 'transparent',
      }}
    >
      <Image
        source={card.image}
        style={{
          width: STICKER_SIZE - spacing(6),
          height: STICKER_SIZE - spacing(6),
          tintColor: unlocked ? undefined : colors.border,
        }}
        resizeMode="contain"
      />
      <Text
        numberOfLines={1}
        style={{
          marginTop: spacing(1),
          fontFamily: font.heading,
          fontSize: font.size.sm,
          color: unlocked ? colors.text : 'transparent',
        }}
      >
        {card.word}
      </Text>
    </View>
  );
}
