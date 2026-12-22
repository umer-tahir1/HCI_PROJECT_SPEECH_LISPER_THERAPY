import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BreathingBubble } from '../../components/child';
import { DEFAULT_BREATH_MS } from '../../components/child/BreathingBubble';
import { BigButton, playSound, ScreenContainer } from '../../components/ui';
import { Mascot } from '../../components/ui/Mascot';
import { services } from '../../services';
import { useSettingsStore } from '../../store/settingsStore';
import { useTheme } from '../../theme';
import { calmStrings as t } from './strings';

/** Breaths spoken along with the bubble; after that the bubble keeps going quietly. */
export const GUIDED_BREATHS = 3;

/**
 * Calm-Down Mode. Opened by the session when the child seems upset. A soft screen, a slow
 * breathing bubble and a calm voice. No timer and no rush: the child (or grown-up) taps
 * "I am ready" to go back to the same word.
 */
export function CalmScreen() {
  const router = useRouter();
  const { colors, font, spacing } = useTheme();
  const rate = useSettingsStore((s) => Math.min(s.settings?.ttsRate ?? 0.7, 0.75));
  const soundOn = useSettingsStore((s) => s.settings?.soundOn ?? true);
  const [breath, setBreath] = useState(0);

  // Speak with the bubble: "Breathe in" as it grows, "Breathe out" as it shrinks.
  useEffect(() => {
    let alive = true;
    const half = DEFAULT_BREATH_MS / 2;
    const timers: ReturnType<typeof setTimeout>[] = [];
    // With sounds off the bubble and the words still guide the breathing, silently.
    const say = (text: string) => alive && soundOn && void services.tts.speak(text, { rate });
    playSound('calm'); // one low, slow chime (silent when sounds are off)
    say(t.intro);
    for (let i = 0; i < GUIDED_BREATHS; i++) {
      timers.push(setTimeout(() => say(t.breatheIn), 2500 + i * DEFAULT_BREATH_MS));
      timers.push(setTimeout(() => say(t.breatheOut), 2500 + i * DEFAULT_BREATH_MS + half));
      timers.push(setTimeout(() => alive && setBreath(i + 1), 2500 + (i + 1) * DEFAULT_BREATH_MS));
    }
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      services.tts.stop();
    };
  }, [rate, soundOn]);

  return (
    <ScreenContainer background="calm">
      {/* Scrolls when the phone uses large text, so the button never covers anything. */}
      <ScrollView
        persistentScrollbar
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing(5),
        }}
      >
        <Mascot mood="calm" size={64} />
        <Text
          accessibilityRole="header"
          style={{
            fontFamily: font.heading,
            fontSize: font.size.xl,
            lineHeight: font.size.xl * 1.25,
            color: colors.text,
            textAlign: 'center',
          }}
        >
          {t.title}
        </Text>
        <BreathingBubble cycleMs={DEFAULT_BREATH_MS} />
        <Text
          style={{
            fontFamily: font.body,
            fontSize: font.size.md,
            color: colors.text,
            textAlign: 'center',
          }}
        >
          {breath >= GUIDED_BREATHS ? t.whenReady : t.followBubble}
        </Text>
      </ScrollView>
      <View style={{ paddingTop: spacing(3), paddingBottom: spacing(4) }}>
        <BigButton
          label={t.ready}
          size="xl"
          variant="secondary"
          onPress={() => {
            services.tts.stop();
            router.back();
          }}
          accessibilityLabel={t.ready}
        />
      </View>
    </ScreenContainer>
  );
}
