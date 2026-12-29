import { useEffect, useState } from 'react';
import { Animated, Image, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { WordCard } from '../../types';
import type { Game } from './games';

export function GameBoard({
  game,
  deck,
  score,
  misses,
}: {
  game: Game;
  deck: WordCard[];
  score: number;
  misses: number;
}) {
  const { colors, font, radius, spacing, motion } = useTheme();
  const [position] = useState(() => new Animated.Value(0));
  const [drop] = useState(() => new Animated.Value(0));
  const moving = motion.enabled && !motion.reduced;
  useEffect(() => {
    const animation = Animated.timing(position, {
      toValue: score / deck.length,
      duration: moving ? 360 : 0,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [score, deck.length, moving, position]);
  useEffect(() => {
    if (!moving || !misses) return;
    const animation = Animated.sequence([
      Animated.timing(drop, { toValue: 23, duration: 200, useNativeDriver: false }),
      Animated.timing(drop, { toValue: 0, duration: 400, useNativeDriver: false }),
    ]);
    animation.start();
    return () => {
      animation.stop();
      drop.setValue(0);
    };
  }, [misses, moving, drop]);

  return (
    <View
      accessible
      accessibilityLabel={game.name + ', ' + score + ' of ' + deck.length + ' words'}
      style={{ padding: spacing(3), backgroundColor: colors.surface, borderRadius: radius.lg }}
    >
      {game.id === 'swing' ? (
        <View style={{ height: 86, marginRight: 40 }}>
          <View
            style={{
              position: 'absolute',
              top: 14,
              left: 0,
              right: 0,
              borderTopWidth: 3,
              borderColor: colors.secondary,
            }}
          />
          <Text style={{ position: 'absolute', left: '100%', top: 0, fontSize: 28 }}>🍌</Text>
          <Animated.View
            style={{
              position: 'absolute',
              top: 12,
              left: position.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
              transform: [{ translateY: drop }],
            }}
          >
            <Image
              source={require('../../../assets/cards/monkey.png')}
              style={{ width: 45, height: 45 }}
            />
          </Animated.View>
        </View>
      ) : (
        <View
          style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing(1) }}
        >
          <Text style={{ fontSize: font.size.xl }}>{game.id === 'train' ? '🚂' : '🧰'}</Text>
          {deck.map((w, i) => (
            <View
              key={w.id}
              style={{
                width: 36,
                height: 38,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: radius.sm,
                borderWidth: 2,
                borderColor: i < score ? colors.success : colors.border,
              }}
            >
              {i < score ? (
                <Image source={w.image} style={{ width: 30, height: 30 }} />
              ) : (
                <Text style={{ color: colors.textMuted }}>{i + 1}</Text>
              )}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
