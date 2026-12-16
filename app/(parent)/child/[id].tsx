import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Text, View } from 'react-native';
import { BigButton, ScreenContainer } from '../../../src/components/ui';
import { getWord } from '../../../src/content';
import { avatarEmoji } from '../../../src/features/child';
import {
  BodyText,
  ParentHeader,
  Section,
  StatsPanel,
  TRACK_LABELS,
  useChildStats,
} from '../../../src/features/parent';
import { useChildProgress } from '../../../src/features/rewards';
import { useChildStore } from '../../../src/store/childStore';
import { useTheme } from '../../../src/theme';
import type { WordProgress } from '../../../src/types';

const safeWord = (id: string) => {
  try {
    return getWord(id);
  } catch {
    return null; // a word removed from the library: skip it
  }
};

/** Words tried but not mastered yet, the hardest first. */
function toPractise(words: WordProgress[]): WordProgress[] {
  return words
    .filter((w) => !w.mastered && w.attempts > 0)
    .sort((a, b) => a.successes / a.attempts - b.successes / b.attempts)
    .slice(0, 6);
}

/** One child's details: stats, mastered words and words to practise together. */
export default function ChildDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, font, spacing } = useTheme();
  const child = useChildStore((s) => s.children.find((c) => c.id === id));
  const stats = useChildStats(child?.id);
  const progress = useChildProgress(child?.id);

  if (!child) {
    return (
      <ScreenContainer>
        <ParentHeader title="Child" />
        <BodyText>This child was not found.</BodyText>
      </ScreenContainer>
    );
  }

  const mastered = progress.words.filter((w) => w.mastered);
  const practise = toPractise(progress.words);
  const wordRow = (list: WordProgress[]) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(3) }}>
      {list.map((w) => {
        const card = safeWord(w.wordId);
        return card ? (
          <View
            key={w.wordId}
            accessible
            accessibilityLabel={card.word}
            style={{ alignItems: 'center' }}
          >
            <Image source={card.image} style={{ width: 44, height: 44 }} resizeMode="contain" />
            <Text style={{ fontFamily: font.body, fontSize: font.size.sm, color: colors.text }}>
              {card.word}
            </Text>
          </View>
        ) : null;
      })}
    </View>
  );

  return (
    <ScreenContainer scroll>
      <View style={{ gap: spacing(4), paddingBottom: spacing(6) }}>
        <ParentHeader title={`${avatarEmoji(child.avatar)} ${child.name}`} />
        <BodyText muted>
          Age {child.ageBand} · {TRACK_LABELS[child.track]}
        </BodyText>
        {stats ? <StatsPanel stats={stats} track={child.track} words={progress.words} /> : null}
        <Section title={`Mastered words (${mastered.length})`}>
          {mastered.length ? (
            wordRow(mastered)
          ) : (
            <BodyText muted>None yet. They come with practice.</BodyText>
          )}
        </Section>
        <Section title="Good words to practise together">
          {practise.length ? (
            wordRow(practise)
          ) : (
            <BodyText muted>Nothing to add right now.</BodyText>
          )}
        </Section>
        <BigButton
          label={`Settings for ${child.name}`}
          size="md"
          onPress={() =>
            router.push({ pathname: '/(parent)/settings', params: { childId: child.id } })
          }
          accessibilityLabel={`Settings for ${child.name}`}
        />
      </View>
    </ScreenContainer>
  );
}
