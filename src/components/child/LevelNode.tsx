import { Image, Pressable, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { LevelNodeProps } from '../../types';
import { CHILD_IMAGES } from './images';

/**
 * One stop on the level map. Open level: big coloured circle with its number.
 * Finished: green with its stars. Not open yet: a soft lock (not tappable).
 */
export function LevelNode({ level, progress, onPress }: LevelNodeProps) {
  const { colors, font, spacing, touch } = useTheme();
  const unlocked = progress?.unlocked ?? level.level === 1;
  const completed = !!progress?.completed;
  const stars = progress?.stars ?? 0;
  const size = touch.child + spacing(4);
  const current = unlocked && !completed;

  const label = !unlocked
    ? `Level ${level.level}, ${level.title}, not open yet`
    : `Level ${level.level}, ${level.title}${completed ? `, ${stars} of 3 stars` : ', play now'}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !unlocked, selected: current }}
      disabled={!unlocked}
      onPress={onPress}
      style={({ pressed }) => ({
        alignItems: 'center',
        gap: spacing(1),
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: !unlocked ? colors.surface : completed ? colors.success : colors.primary,
          borderWidth: current ? 5 : 3,
          borderColor: current ? colors.accent : colors.border,
        }}
      >
        {unlocked ? (
          <Text style={{ fontFamily: font.heading, fontSize: font.size.xl, color: '#FFFFFF' }}>
            {level.level}
          </Text>
        ) : (
          <Image
            source={CHILD_IMAGES.locked}
            style={{ width: size * 0.45, height: size * 0.45, opacity: 0.6 }}
            resizeMode="contain"
          />
        )}
      </View>
      {unlocked ? (
        <View style={{ flexDirection: 'row', gap: 2 }}>
          {[0, 1, 2].map((i) => (
            <Image
              key={i}
              source={CHILD_IMAGES.star}
              style={{ width: 20, height: 20, tintColor: i < stars ? undefined : colors.border }}
              resizeMode="contain"
            />
          ))}
        </View>
      ) : null}
      <Text
        numberOfLines={1}
        style={{
          fontFamily: font.body,
          fontSize: font.size.sm,
          color: unlocked ? colors.text : colors.textMuted,
        }}
      >
        {level.title}
      </Text>
    </Pressable>
  );
}
