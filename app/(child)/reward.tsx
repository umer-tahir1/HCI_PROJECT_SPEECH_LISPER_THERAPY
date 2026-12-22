import { useRouter } from 'expo-router';
import { Image, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SproutGrowth, StarBurst, StickerTile } from '../../src/components/child';
import { CHILD_IMAGES } from '../../src/components/child/images';
import { BigButton, Celebration, ScreenContainer } from '../../src/components/ui';
import { getWord } from '../../src/content';
import { useSpokenIntro } from '../../src/features/child';
import { masteredIds, rewardView, useChildProgress } from '../../src/features/rewards';
import { useChildStore } from '../../src/store/childStore';
import { useSessionStore } from '../../src/store/sessionStore';
import { useTheme } from '../../src/theme';

/** After a session: stars, new stickers, the Sprout growing and any new level. Always kind. */
export default function Reward() {
  const router = useRouter();
  const { colors, font, motion, radius, spacing } = useTheme();
  const summary = useSessionStore((s) => s.lastSummary);
  const child = useChildStore((s) => s.activeChild);
  const progress = useChildProgress(child?.id);

  const view =
    summary && progress.loaded
      ? rewardView(summary, masteredIds(progress.words).size, getWord)
      : null;
  useSpokenIntro(view ? view.spoken : progress.loaded ? 'See you next time!' : null);

  const appear = (i: number) => (motion.enabled ? FadeInDown.delay(400 + i * 500) : undefined);
  const text = { fontFamily: font.body, fontSize: font.size.lg, color: colors.text };

  return (
    <ScreenContainer background="celebrate">
      <ScrollView
        persistentScrollbar // many new stickers: shows that there is more below
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing(2),
        }}
      >
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            alignSelf: 'stretch',
            fontFamily: font.heading,
            fontSize: font.size.xxl,
            color: colors.text,
            textAlign: 'center',
          }}
        >
          {view?.title ?? 'Great job!'}
        </Text>
        {view ? (
          <>
            <StarBurst stars={view.stars} />
            <Animated.View entering={appear(1)} style={{ alignItems: 'center' }}>
              <SproutGrowth
                stage={view.sproutBefore}
                animateTo={view.sproutGrew ? view.sproutAfter : undefined}
              />
              {view.sproutGrew ? <Text style={text}>Your Sprout grew!</Text> : null}
            </Animated.View>
            {view.newStickers.length > 0 ? (
              <Animated.View entering={appear(2)} style={{ alignItems: 'center', gap: spacing(2) }}>
                <Text style={text}>
                  {view.newStickers.length === 1 ? 'New sticker!' : 'New stickers!'}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: spacing(2),
                  }}
                >
                  {view.newStickers.map((card) => (
                    <StickerTile key={card.id} card={card} unlocked />
                  ))}
                </View>
              </Animated.View>
            ) : null}
            {view.levelUnlocked ? (
              <Animated.View
                entering={appear(3)}
                accessible
                accessibilityLabel={`Level ${view.levelUnlocked} is open`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing(2),
                  paddingHorizontal: spacing(4),
                  paddingVertical: spacing(2),
                  borderRadius: radius.pill,
                  backgroundColor: colors.surface,
                  borderWidth: 2,
                  borderColor: colors.success,
                }}
              >
                <Image source={CHILD_IMAGES.trophy} style={{ width: 40, height: 40 }} />
                <Text style={{ ...text, fontFamily: font.heading }}>
                  Level {view.levelUnlocked} is open!
                </Text>
              </Animated.View>
            ) : null}
          </>
        ) : !summary ? (
          <Text style={text}>See you next time!</Text>
        ) : null}
      </ScrollView>
      <View style={{ paddingTop: spacing(3), paddingBottom: spacing(4) }}>
        <BigButton
          label="Home"
          icon={<Text style={{ fontSize: font.size.xl }}>🏠</Text>}
          size="xl"
          onPress={() => router.replace('/(child)/home')}
          accessibilityLabel="Back to home"
        />
      </View>
      <Celebration visible intensity="big" />
    </ScreenContainer>
  );
}
