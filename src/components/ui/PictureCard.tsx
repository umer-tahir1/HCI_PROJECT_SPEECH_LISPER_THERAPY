import { useEffect } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { PictureCardProps } from '../../types';
import { playSound } from './feedback';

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
  const { colors, font, radius, spacing, motion } = useTheme();
  const box = SIZES[size];
  const scale = useSharedValue(1);
  const tilt = useSharedValue(0);
  const glow = useSharedValue(1);

  const slide = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(slide);
    slide.value = motion.enabled && !motion.reduced ? -box : 0;
    slide.value = withTiming(0, { duration: 280 });
    return () => cancelAnimation(slide);
  }, [card.id, motion.enabled, motion.reduced, slide, box]);

  const departure = useSharedValue(0);
  useEffect(() => {
    if (state === 'success' && motion.enabled && !motion.reduced) {
      departure.value = withDelay(380, withTiming(box * 1.7, { duration: 340 }));
      return () => {
        cancelAnimation(departure);
        departure.value = 0;
      };
    }
  }, [state, motion.enabled, motion.reduced, departure, box]);

  // Each state has its own small, kind movement and sound. Nothing shakes "no".
  useEffect(() => {
    cancelAnimation(scale);
    cancelAnimation(tilt);
    cancelAnimation(glow);
    scale.value = 1;
    tilt.value = 0;
    glow.value = 1;
    if (state === 'success') playSound('success');
    if (state === 'close' || state === 'retry') playSound('gentle');
    if (!motion.enabled) return;
    const k = motion.reduced ? 0.5 : 1;
    if (state === 'success') {
      // A happy hop.
      scale.value = withSequence(
        withTiming(1 + 0.08 * k, { duration: 180, easing: Easing.out(Easing.quad) }),
        withSpring(1, { damping: 6 }),
      );
    } else if (state === 'close') {
      // A slow, friendly lean: "nearly!".
      tilt.value = withSequence(
        withTiming(3 * k, { duration: 300 }),
        withTiming(-3 * k, { duration: 500 }),
        withTiming(0, { duration: 300 }),
      );
    } else if (state === 'listening') {
      // The frame softly breathes while the app listens.
      glow.value = withRepeat(
        withTiming(0.45, {
          duration: motion.reduced ? 1400 : 900,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true,
      );
    }
  }, [state, motion.enabled, motion.reduced, scale, tilt, glow]);

  const moveStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: slide.value + departure.value },
      { scale: scale.value },
      { rotate: `${tilt.value}deg` },
    ],
  }));
  const frameStyle = useAnimatedStyle(() => ({ opacity: glow.value }));
  let wordOffset = 0;
  const syllableLabels: string[] = [];
  for (const syllable of card.syllables) {
    const start = wordOffset;
    if (card.word[wordOffset] === ' ') wordOffset += 1;
    wordOffset += syllable.length;
    syllableLabels.push(card.word.slice(start, wordOffset));
  }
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
    <Animated.View style={moveStyle}>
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
          borderColor: state === 'listening' ? colors.border : borderColor,
          backgroundColor: colors.surface,
        }}
      >
        {state === 'listening' ? (
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: -6,
                left: -6,
                right: -6,
                bottom: -6,
                borderRadius: radius.lg,
                borderWidth: 6,
                borderColor,
              },
              frameStyle,
            ]}
          />
        ) : null}
        <Image source={card.image} style={{ width: box, height: box }} resizeMode="contain" />
        {showWord ? (
          <View style={{ flexDirection: 'row', marginTop: spacing(2) }}>
            {syllableLabels.map((syl, i) => (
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
    </Animated.View>
  );
}
