import { Image, Pressable, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { PictureCardProps } from '../../types';

const SIZES = { sm: 120, md: 200, lg: 280 } as const;

const STATE_LABEL: Record<PictureCardProps['state'], string> = {
  idle: '',
  listening: ', listening',
  success: ', great job',
  close: ', nearly there',
  retry: ', let us try again',
};

export function PictureCard({
  card,
  state,
  size = 'lg',
  showWord = true,
  highlightSyllable,
  onPress,
}: PictureCardProps) {
  const { colors, font, radius, spacing } = useTheme();
  const box = SIZES[size];
  // No red anywhere: "close" and "retry" both use the gentle yellow.
  const borderColor =
    state === 'listening'
      ? colors.primary
      : state === 'success'
        ? colors.success
        : state === 'close' || state === 'retry'
          ? colors.gentle
          : colors.border;
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={`${card.word}${STATE_LABEL[state]}`}
      disabled={!onPress}
      onPress={onPress}
      style={{
        width: box + spacing(8),
        padding: spacing(4),
        alignItems: 'center',
        borderRadius: radius.lg,
        borderWidth: 6,
        borderColor,
        backgroundColor: colors.surface,
      }}
    >
      <Image source={card.image} style={{ width: box, height: box }} resizeMode="contain" />
      {showWord ? (
        <View style={{ flexDirection: 'row', marginTop: spacing(2) }}>
          {card.syllables.map((syl, i) => (
            <Text
              key={`${syl}-${i}`}
              style={{
                fontFamily: font.heading,
                fontSize: font.size.xl,
                color: i === highlightSyllable ? colors.primary : colors.text,
              }}
            >
              {syl}
            </Text>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}
