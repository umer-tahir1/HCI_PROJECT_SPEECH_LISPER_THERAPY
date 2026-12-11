import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { LevelMap } from '../../src/components/child';
import { CHILD_IMAGES } from '../../src/components/child/images';
import { BigButton, ScreenContainer } from '../../src/components/ui';
import { LEVELS, getLevelWords } from '../../src/content';
import { ChildHeader, useSpokenIntro } from '../../src/features/child';
import {
  currentLevel,
  levelStates,
  totalStars,
  useChildProgress,
} from '../../src/features/rewards';
import { services } from '../../src/services';
import { useChildStore } from '../../src/store/childStore';
import { useSettingsStore } from '../../src/store/settingsStore';
import { useTheme } from '../../src/theme';

/** The garden path of 10 levels. Tap an open level to see its words. */
export default function Levels() {
  const router = useRouter();
  const { colors, font, radius, spacing } = useTheme();
  const child = useChildStore((s) => s.activeChild);
  const rate = useSettingsStore((s) => s.settings?.ttsRate ?? 0.85);
  const soundOn = useSettingsStore((s) => s.settings?.soundOn ?? true);
  const progress = useChildProgress(child?.id);
  const states = levelStates(LEVELS, progress.levels);
  const now = currentLevel(progress.levels);
  const [picked, setPicked] = useState<number | null>(null);

  useSpokenIntro(child?.ageBand === '1-5' ? 'Here is your garden path.' : null);

  const pickedDef = LEVELS.find((l) => l.level === picked);
  const pickedState = states.find((s) => s.level === picked);
  const preview = pickedDef && child ? getLevelWords(pickedDef.level, child.track).slice(0, 4) : [];

  const select = (level: number) => {
    setPicked(level);
    const def = LEVELS.find((l) => l.level === level);
    const st = states.find((s) => s.level === level);
    if (def && soundOn) {
      services.tts.stop();
      void services.tts.speak(
        st?.completed
          ? `Level ${level}, ${def.title}. You got ${st.stars} ${st.stars === 1 ? 'star' : 'stars'} here!`
          : `Level ${level}, ${def.title}. Let's play!`,
        { rate },
      );
    }
  };

  return (
    <ScreenContainer>
      <ChildHeader title="My levels" />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing(1),
          marginTop: spacing(2),
        }}
        accessible
        accessibilityLabel={`${totalStars(states)} stars so far`}
      >
        <Image source={CHILD_IMAGES.star} style={{ width: 28, height: 28 }} />
        <Text style={{ fontFamily: font.heading, fontSize: font.size.lg, color: colors.text }}>
          {totalStars(states)}
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1, marginTop: spacing(2) }}
        contentContainerStyle={{ paddingBottom: spacing(6) }}
      >
        <LevelMap levels={LEVELS} progress={states} onSelect={select} />
      </ScrollView>

      {pickedDef && pickedState ? (
        <View
          style={{
            padding: spacing(3),
            gap: spacing(2),
            borderRadius: radius.lg,
            borderWidth: 2,
            borderColor: colors.border,
            backgroundColor: colors.surface,
          }}
        >
          <Text
            style={{
              fontFamily: font.heading,
              fontSize: font.size.lg,
              color: colors.text,
              textAlign: 'center',
            }}
          >
            Level {pickedDef.level} · {pickedDef.title}
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing(2) }}>
            {preview.map((w) => (
              <Image
                key={w.id}
                source={w.image}
                accessibilityLabel={w.word}
                style={{ width: 56, height: 56 }}
                resizeMode="contain"
              />
            ))}
          </View>
          {pickedDef.level === now ? (
            <BigButton
              label="Play"
              icon={<Text style={{ fontSize: font.size.lg }}>▶️</Text>}
              onPress={() => router.push('/(child)/session')}
              accessibilityLabel={`Play level ${pickedDef.level}`}
            />
          ) : (
            <Text
              style={{
                fontFamily: font.body,
                fontSize: font.size.md,
                color: colors.text,
                textAlign: 'center',
              }}
            >
              {pickedState.completed
                ? `You got ${pickedState.stars} ${pickedState.stars === 1 ? 'star' : 'stars'} here!`
                : 'Play to open this level.'}
            </Text>
          )}
        </View>
      ) : null}
    </ScreenContainer>
  );
}
