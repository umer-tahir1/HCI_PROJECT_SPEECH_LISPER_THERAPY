import { useRouter } from 'expo-router';
import { Image, ScrollView, Text, View } from 'react-native';
import { SproutGrowth, useShortScreen } from '../../src/components/child';
import { CHILD_IMAGES } from '../../src/components/child/images';
import { BigButton, ScreenContainer } from '../../src/components/ui';
import { LEVELS, getWord } from '../../src/content';
import { TRACKS } from '../../src/config/tracks';
import { ChildHeader, Avatar, useSpokenIntro } from '../../src/features/child';
import {
  levelStates,
  masteredIds,
  sproutStage,
  totalStars,
  useChildProgress,
  wordsForTrack,
} from '../../src/features/rewards';
import { useChildStore } from '../../src/store/childStore';
import { useTheme } from '../../src/theme';

/** "Me": the child's animal, name, Sprout and how many stars and stickers they have. */
export default function Profile() {
  const router = useRouter();
  const { colors, font, radius, spacing } = useTheme();
  const short = useShortScreen();
  const child = useChildStore((s) => s.activeChild);
  const progress = useChildProgress(child?.id);

  const stars = totalStars(levelStates(LEVELS, progress.levels));
  const trackWords = child ? wordsForTrack(LEVELS, TRACKS[child.track].useLispWords, getWord) : [];
  const won = trackWords.filter((w) => masteredIds(progress.words).has(w.id)).length;

  useSpokenIntro(
    child && progress.loaded
      ? `This is you, ${child.name}! You have ${stars} stars and ${won} stickers.`
      : null,
  );

  const tile = (image: number, value: number, label: string) => (
    <View
      accessible
      accessibilityLabel={`${value} ${label}`}
      style={{
        flex: 1,
        flexDirection: short ? 'row' : 'column',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: spacing(2),
        alignItems: 'center',
        padding: spacing(short ? 2 : 3),
        borderRadius: radius.lg,
        borderWidth: 2,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      <Image
        source={image}
        style={{ width: short ? 32 : 44, height: short ? 32 : 44 }}
        resizeMode="contain"
      />
      <Text style={{ fontFamily: font.heading, fontSize: font.size.xl, color: colors.text }}>
        {value}
      </Text>
      <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.text }}>
        {label}
      </Text>
    </View>
  );

  return (
    <ScreenContainer>
      <ChildHeader title="Me" />
      {/* Scrolls when the phone uses large text, so the button never covers anything. */}
      <ScrollView
        persistentScrollbar
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing(short ? 1 : 3),
          paddingVertical: spacing(short ? 1 : 3),
        }}
      >
        <Avatar id={child?.avatar} size={short ? 64 : 104} />
        <Text
          accessibilityRole="header"
          style={{
            fontFamily: font.heading,
            fontSize: short ? font.size.xl : font.size.xxl,
            color: colors.text,
          }}
        >
          {child?.name ?? ''}
        </Text>
        <SproutGrowth stage={sproutStage(masteredIds(progress.words).size)} />
        <View style={{ flexDirection: 'row', gap: spacing(3), alignSelf: 'stretch' }}>
          {tile(CHILD_IMAGES.star, stars, stars === 1 ? 'star' : 'stars')}
          {tile(CHILD_IMAGES.gift, won, won === 1 ? 'sticker' : 'stickers')}
        </View>
      </ScrollView>
      <View style={{ paddingBottom: spacing(4) }}>
        <BigButton
          label="My stickers"
          icon={<Image source={CHILD_IMAGES.gift} style={{ width: 36, height: 36 }} />}
          size="xl"
          onPress={() => router.push('/(child)/stickers')}
          accessibilityLabel="My sticker book"
        />
      </View>
    </ScreenContainer>
  );
}
