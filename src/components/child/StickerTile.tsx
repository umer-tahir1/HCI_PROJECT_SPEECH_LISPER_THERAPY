import { Image, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { StickerTileProps } from '../../types';

/** Tile width: three fit side by side on a small phone. */
export const STICKER_SIZE = 96;

/**
 * A word the child has mastered. Not won yet: a soft shadow shape with its word in grey,
 * so the child knows which word wins it.
 */
export function StickerTile({ card, unlocked }: StickerTileProps) {
  const { colors, font, radius, spacing } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={unlocked ? `${card.word} sticker` : `${card.word} sticker, not won yet`}
      style={{
        width: STICKER_SIZE,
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
          width: STICKER_SIZE - spacing(8),
          height: STICKER_SIZE - spacing(8),
          tintColor: unlocked ? undefined : colors.border,
        }}
        resizeMode="contain"
      />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{
          marginTop: spacing(1),
          fontFamily: unlocked ? font.heading : font.body,
          fontSize: font.size.sm,
          color: unlocked ? colors.text : colors.textMuted,
        }}
      >
        {card.word}
      </Text>
    </View>
  );
}
