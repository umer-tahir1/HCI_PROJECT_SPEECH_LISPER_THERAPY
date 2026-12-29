import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SproutGrowth, VisualSchedule } from '../../src/components/child';
import { BigButton, ScreenContainer } from '../../src/components/ui';
import { LEVELS } from '../../src/content';
import { SCHEDULE } from '../../src/engine/sessionPlanner';
import { Avatar, useSpokenIntro } from '../../src/features/child';
import {
  currentLevel,
  masteredIds,
  sproutStage,
  useChildProgress,
  wordsToNextStage,
} from '../../src/features/rewards';
import { useChildStore } from '../../src/store/childStore';
import { useTheme } from '../../src/theme';

export default function Home() {
  const router = useRouter();
  const { colors, font, radius, spacing } = useTheme();
  const child = useChildStore((s) => s.activeChild);
  const progress = useChildProgress(child?.id);

  const mastered = masteredIds(progress.words).size;
  const level = currentLevel(progress.levels);
  const levelDef = LEVELS.find((l) => l.level === level);
  const reader = child?.ageBand === '6-10';
  const toGrow = wordsToNextStage(mastered);

  // Ages 1-5 cannot read yet: say what to do.
  useSpokenIntro(child && !reader ? `Hi ${child.name}! Tap the big Play button to start.` : null);

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(3) }}>
        <Avatar id={child?.avatar} size={56} />
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ flex: 1, fontFamily: font.heading, fontSize: font.size.xl, color: colors.text }}
        >
          {child ? `Hi ${child.name}!` : 'Hi!'}
        </Text>
        <BigButton
          icon={<Text style={{ fontSize: font.size.lg }}>👪</Text>}
          size="md"
          variant="soft"
          onPress={() => router.push('/(parent)')}
          accessibilityLabel="Grown-ups area"
        />
      </View>

      {/* Scrolls when the phone uses large text, so the button never covers anything. */}
      <ScrollView
        persistentScrollbar
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing(3),
        }}
      >
        <SproutGrowth stage={sproutStage(mastered)} />
        {reader && progress.loaded ? (
          <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.textMuted }}>
            {toGrow > 0
              ? `${toGrow} more ${toGrow === 1 ? 'word' : 'words'} to help Sprout grow`
              : 'Sprout is in full bloom!'}
          </Text>
        ) : null}
        {levelDef ? (
          <Text style={{ fontFamily: font.heading, fontSize: font.size.lg, color: colors.text }}>
            Level {level} · {levelDef.title}
          </Text>
        ) : null}
        {/* What a session looks like, so there are no surprises. */}
        <View
          style={{
            alignSelf: 'stretch',
            padding: spacing(2),
            borderRadius: radius.lg,
            backgroundColor: colors.surface,
            borderWidth: 2,
            borderColor: colors.border,
          }}
        >
          <VisualSchedule steps={SCHEDULE} current={-1} />
        </View>
      </ScrollView>

      <View style={{ gap: spacing(3), paddingTop: spacing(3), paddingBottom: spacing(4) }}>
        <BigButton
          label="Play"
          icon={<Text style={{ fontSize: font.size.xl }}>▶️</Text>}
          size="xl"
          onPress={() => router.push('/(child)/session')}
          accessibilityLabel="Play"
        />
        <View style={{ flexDirection: 'row', gap: spacing(3) }}>
          <View style={{ flex: 1 }}>
            <BigButton
              label="Games"
              icon={<Text>🎮</Text>}
              size="md"
              variant="secondary"
              onPress={() => router.push('/(child)/games')}
              accessibilityLabel="Word games"
            />
          </View>
          <View style={{ flex: 1 }}>
            <BigButton
              label="Levels"
              icon={<Text style={{ fontSize: font.size.lg }}>🗺️</Text>}
              variant="soft"
              onPress={() => router.push('/(child)/levels')}
              accessibilityLabel="Level map"
            />
          </View>
          <View style={{ flex: 1 }}>
            <BigButton
              label="Me"
              icon={<Avatar id={child?.avatar} size={32} />}
              variant="soft"
              onPress={() => router.push('/(child)/profile')}
              accessibilityLabel="My page and stickers"
            />
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}
