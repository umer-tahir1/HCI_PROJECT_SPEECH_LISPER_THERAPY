import { Image, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { StarBurstProps } from '../../types';
import { CHILD_IMAGES } from './images';
import { useShortScreen } from './useShortScreen';

/**
 * 0-3 stars for a session. Earned stars pop in one by one (a gentle fade when motion is
 * reduced, still when it is off). Stars not earned are soft outlines, never a "fail" mark.
 */
export function StarBurst({ stars }: StarBurstProps) {
  const { colors, motion, spacing } = useTheme();
  const scale = useShortScreen() ? 0.7 : 1;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${stars} of 3 stars`}
      style={{ alignItems: 'center', justifyContent: 'center' }}
    >
      {stars === 3 && motion.enabled ? (
        // The fade runs on the wrapper; the picture keeps its own low opacity.
        <Animated.View entering={FadeIn.delay(900).duration(600)} style={{ position: 'absolute' }}>
          <Image
            source={CHILD_IMAGES.sparkles}
            style={{ width: 180 * scale, height: 180 * scale, opacity: 0.25 }}
            resizeMode="contain"
          />
        </Animated.View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing(2) }}>
        {[0, 1, 2].map((i) => {
          const size = (i === 1 ? 96 : 76) * scale; // the middle star sits higher and bigger
          const lift = { marginBottom: i === 1 ? spacing(4) : 0 };
          if (i >= stars) {
            return (
              <Image
                key={i}
                source={CHILD_IMAGES.star}
                style={[{ width: size, height: size, tintColor: colors.border }, lift]}
                resizeMode="contain"
              />
            );
          }
          const entering = !motion.enabled
            ? undefined
            : motion.reduced
              ? FadeIn.delay(i * 250).duration(400)
              : ZoomIn.delay(250 + i * 350).springify();
          return (
            <Animated.Image
              key={i}
              entering={entering}
              source={CHILD_IMAGES.star}
              style={[{ width: size, height: size }, lift]}
              resizeMode="contain"
            />
          );
        })}
      </View>
    </View>
  );
}
