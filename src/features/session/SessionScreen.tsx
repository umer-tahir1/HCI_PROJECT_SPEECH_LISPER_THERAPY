import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { BackHandler, Text, View, useWindowDimensions } from 'react-native';
import {
  BigButton,
  MicButton,
  PictureCard,
  ProgressDots,
  ScreenContainer,
} from '../../components/ui';
import { MouthGuide } from '../../components/ui/MouthGuide';
import { Mascot } from '../../components/ui/Mascot';
import { VisualSchedule } from '../../components/child';
import { SCHEDULE } from '../../engine/sessionPlanner';
import { services } from '../../services';
import { useChildStore } from '../../store/childStore';
import { useSessionStore } from '../../store/sessionStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useTheme } from '../../theme';
import type { Child, ChildSettings } from '../../types';
import { HoldToExit } from './HoldToExit';
import { sessionStrings as t } from './strings';
import { useSession } from './useSession';

function SessionRunner({ child, settings }: { child: Child; settings: ChildSettings }) {
  const router = useRouter();
  const { colors, font, spacing } = useTheme();
  const { height, fontScale } = useWindowDimensions();
  const setLastSummary = useSessionStore((s) => s.setLastSummary);

  const session = useSession({
    child,
    settings,
    services,
    onCalm: () => router.push('/(child)/calm'),
    onFinish: (summary) => {
      setLastSummary(summary);
      router.replace('/(child)/reward');
    },
    onExit: () => router.replace('/(child)/home'),
  });
  const { ui } = session;

  // Coming back from Calm-Down Mode carries on with the same word.
  const { resume } = session;
  useFocusEffect(useCallback(() => resume(), [resume]));

  // The Android back button must not drop a session: leaving needs press-and-hold.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  const reader = child.ageBand === '6-10'; // 6–10: text and hints too. 1–5: spoken + pictured only.
  // Big card only on tall screens, so the mascot, card, hint and mic never overlap.
  const assisting = ui.phase === 'assist';
  // The grown-up's three buttons need room too: the card is a size smaller while they show.
  // Smaller card on short phones, while the grown-up buttons show, and with large phone text
  // (the words under the card take more room), so nothing overlaps.
  const roomy = height >= 860 && fontScale <= 1.15;
  const cardSize = roomy ? (assisting ? 'md' : 'lg') : assisting || fontScale > 1.15 ? 'sm' : 'md';

  return (
    <ScreenContainer background={ui.phase === 'break' ? 'calm' : 'default'}>
      {/* Every touch is watched for fast tapping (a sign the child is getting frustrated). */}
      <View style={{ flex: 1 }} onTouchStart={session.registerTap}>
        {/* Top: Visual Schedule, always in the same place. */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(3) }}>
          <HoldToExit onExit={session.exit} />
          <View style={{ flex: 1 }}>
            <VisualSchedule steps={SCHEDULE} current={ui.scheduleIndex} />
          </View>
        </View>
        {ui.totalWords > 0 ? (
          <View style={{ marginTop: spacing(3) }}>
            <ProgressDots total={ui.totalWords} current={ui.wordIndex} />
          </View>
        ) : null}

        {/* Middle: the picture; under it the mouth tip, then the mascot with what is happening. */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing(2) }}>
          {ui.card ? (
            <PictureCard
              card={ui.card}
              state={ui.cardState}
              size={cardSize}
              showWord
              highlightSyllable={ui.highlight}
            />
          ) : null}
          {ui.mouthSound ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(3) }}>
              <MouthGuide sound={ui.mouthSound} playing size={56} />
              {reader ? (
                <Text
                  style={{
                    flexShrink: 1,
                    fontFamily: font.body,
                    fontSize: font.size.md,
                    color: colors.text,
                  }}
                >
                  {t.mouthTip[ui.mouthSound]}
                </Text>
              ) : null}
            </View>
          ) : null}
          {/* Status: the mascot shows the mood; readers also see the words. Always announced. */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(2) }}>
            <Mascot mood={ui.mood} size={48} />
            <Text
              accessibilityLiveRegion="polite"
              style={
                reader
                  ? {
                      flexShrink: 1,
                      fontFamily: font.body,
                      // Smaller while the mouth tip is also showing, so everything fits.
                      fontSize: ui.mouthSound ? font.size.md : font.size.lg,
                      color: colors.text,
                    }
                  : { position: 'absolute', opacity: 0, height: 1, width: 1 }
              }
            >
              {ui.message}
            </Text>
          </View>
        </View>

        {/* Bottom: the mic is ALWAYS in this same spot. A grown-up's buttons sit just above it. */}
        {assisting ? (
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap', // three big buttons do not fit one row on a phone
              gap: spacing(2),
              justifyContent: 'center',
              paddingHorizontal: spacing(2),
              marginBottom: spacing(3),
            }}
          >
            <BigButton
              label={t.said}
              size="md"
              onPress={() => session.assistAnswer('correct')}
              accessibilityLabel={t.said}
            />
            <BigButton
              label={t.close}
              size="md"
              variant="secondary"
              onPress={() => session.assistAnswer('close')}
              accessibilityLabel={t.close}
            />
            <BigButton
              label={t.again}
              size="md"
              variant="soft"
              onPress={() => session.assistAnswer('try_again')}
              accessibilityLabel={t.again}
            />
          </View>
        ) : null}
        <View style={{ alignItems: 'center', paddingBottom: spacing(4) }}>
          <MicButton
            listening={ui.phase === 'listening'}
            volume={ui.volume}
            disabled={ui.phase !== 'listening'}
            onPress={session.stopListening}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

export default function SessionScreen() {
  const child = useChildStore((s) => s.activeChild);
  const settings = useSettingsStore((s) => s.settings);

  if (!child) return <Redirect href="/(child)/home" />;
  // Wait for this child's settings before starting (so the track's look and pacing apply).
  if (!settings || settings.childId !== child.id)
    return (
      <ScreenContainer>
        <View />
      </ScreenContainer>
    );
  return <SessionRunner key={child.id} child={child} settings={settings} />;
}
