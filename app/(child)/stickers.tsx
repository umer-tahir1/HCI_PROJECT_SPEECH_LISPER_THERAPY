import { Image, ScrollView, Text, View } from 'react-native';
import { StickerTile } from '../../src/components/child';
import { ScreenContainer } from '../../src/components/ui';
import { CATEGORIES, LEVELS, getWord } from '../../src/content';
import { TRACKS } from '../../src/config/tracks';
import { ChildHeader, useSpokenIntro } from '../../src/features/child';
import {
  masteredIds,
  stickerBook,
  useChildProgress,
  wordsForTrack,
} from '../../src/features/rewards';
import { useChildStore } from '../../src/store/childStore';
import { useTheme } from '../../src/theme';

/** The sticker book: every word the child has mastered, one page per world. */
export default function Stickers() {
  const { colors, font, spacing } = useTheme();
  const child = useChildStore((s) => s.activeChild);
  const progress = useChildProgress(child?.id);

  const words = child ? wordsForTrack(LEVELS, TRACKS[child.track].useLispWords, getWord) : [];
  const pages = stickerBook(CATEGORIES, words, masteredIds(progress.words));
  const won = pages.reduce((n, p) => n + p.won, 0);

  useSpokenIntro(
    progress.loaded
      ? won > 0
        ? `You have ${won} ${won === 1 ? 'sticker' : 'stickers'}! Say words well to win more.`
        : 'Say words well to win stickers!'
      : null,
  );

  return (
    <ScreenContainer>
      <ChildHeader title="My stickers" />
      <Text
        style={{
          marginTop: spacing(2),
          fontFamily: font.body,
          fontSize: font.size.md,
          color: colors.text,
          textAlign: 'center',
        }}
      >
        {won} of {words.length} stickers
      </Text>
      <ScrollView
        style={{ flex: 1, marginTop: spacing(2) }}
        contentContainerStyle={{ gap: spacing(5), paddingBottom: spacing(6) }}
      >
        {pages.map((page) => (
          <View key={page.category} style={{ gap: spacing(2) }}>
            <View
              accessibilityRole="header"
              accessible
              accessibilityLabel={`${page.label}, ${page.won} of ${page.stickers.length}`}
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(2) }}
            >
              <Image source={page.image} style={{ width: 36, height: 36 }} resizeMode="contain" />
              <Text
                style={{ fontFamily: font.heading, fontSize: font.size.lg, color: colors.text }}
              >
                {page.label}
              </Text>
              <Text
                style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.textMuted }}
              >
                {page.won} / {page.stickers.length}
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: spacing(2),
                justifyContent: 'center',
              }}
            >
              {page.stickers.map((s) => (
                <StickerTile key={s.card.id} card={s.card} unlocked={s.unlocked} />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}
