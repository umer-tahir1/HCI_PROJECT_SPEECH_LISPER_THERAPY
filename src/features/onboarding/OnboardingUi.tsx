import { useFocusEffect, useRouter } from 'expo-router';
import { type ReactNode, useCallback } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BigButton, Mascot, ProgressDots } from '../../components/ui';
import { services } from '../../services';
import { useTheme } from '../../theme';
import type { MascotProps } from '../../types';
import { useOnboardingStore } from './onboardingStore';
import { type StepId, stepsFor } from './steps';
import { ONBOARDING } from './strings';

/** True while the grown-up wants spoken instructions (the sound choice on the sensory step). */
function useVoiceOn(): boolean {
  return useOnboardingStore((s) => s.draft.sensory?.soundOn ?? true);
}

export function sayNow(text: string) {
  services.tts.stop();
  void services.tts.speak(text, { rate: 0.85 });
}

/** Reads `text` once when the step comes into view (pictures + voice, HCI no-reading rule). */
export function useOnboardingVoice(text: string | null) {
  const voiceOn = useVoiceOn();
  useFocusEffect(
    useCallback(() => {
      if (!text || !voiceOn) return;
      const t = setTimeout(() => sayNow(text), 400);
      return () => {
        clearTimeout(t);
        services.tts.stop();
      };
    }, [text, voiceOn]),
  );
}

/**
 * Same frame on every onboarding step: Back, progress dots and "hear it again" on top,
 * Sprout and the title, the step's content, then one big Next at the bottom.
 */
export function OnboardingStep(props: {
  step: StepId;
  title: string;
  say: string;
  mood?: MascotProps['mood'];
  hint?: string;
  children?: ReactNode;
  nextLabel?: string;
  nextDisabled?: boolean;
  onNext?: () => void;
  /** Set false on steps that handle their own buttons. */
  showNext?: boolean;
}) {
  const router = useRouter();
  const { colors, font, spacing } = useTheme();
  const mode = useOnboardingStore((s) => s.mode);
  const voiceOn = useVoiceOn();
  useOnboardingVoice(props.say);

  const steps = stepsFor(mode);
  const index = steps.indexOf(props.step);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, padding: spacing(4), gap: spacing(3) }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(3) }}>
            {/* Right after sign-up there is nothing to go back to. */}
            {router.canGoBack() && props.step !== 'privacy' ? (
              <BigButton
                icon={<Text style={{ fontSize: font.size.lg, color: colors.text }}>←</Text>}
                size="md"
                variant="soft"
                onPress={() => router.back()}
                accessibilityLabel={ONBOARDING.back}
              />
            ) : (
              <View style={{ width: 64 }} />
            )}
            <View style={{ flex: 1 }}>
              <ProgressDots total={steps.length} current={Math.max(index, 0)} />
            </View>
            {voiceOn ? (
              <BigButton
                icon={<Text style={{ fontSize: font.size.lg }}>🔊</Text>}
                size="md"
                variant="soft"
                onPress={() => sayNow(props.say)}
                accessibilityLabel={ONBOARDING.hearAgain}
              />
            ) : (
              <View style={{ width: 64 }} />
            )}
          </View>

          <View style={{ alignItems: 'center', gap: spacing(2) }}>
            <Mascot mood={props.mood ?? 'happy'} size={56} />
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
              {props.title}
            </Text>
            {props.hint ? (
              <Text
                style={{
                  fontFamily: font.body,
                  fontSize: font.size.md,
                  color: colors.textMuted,
                  textAlign: 'center',
                }}
              >
                {props.hint}
              </Text>
            ) : null}
          </View>

          <View style={{ gap: spacing(3) }}>{props.children}</View>

          <View style={{ flex: 1 }} />
          {props.showNext === false ? null : (
            <BigButton
              label={props.nextLabel ?? ONBOARDING.next}
              size="lg"
              disabled={props.nextDisabled}
              onPress={() => props.onNext?.()}
              accessibilityLabel={props.nextLabel ?? ONBOARDING.next}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Lays tiles out two per row. */
export function TileGrid({ children }: { children: ReactNode[] }) {
  const { spacing } = useTheme();
  const rows: ReactNode[][] = [];
  children.forEach((c, i) => (i % 2 === 0 ? rows.push([c]) : rows[rows.length - 1].push(c)));
  return (
    <View style={{ gap: spacing(3) }}>
      {rows.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: spacing(3) }}>
          {row}
          {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
}

/** Go to the next step of the current flow. */
export function useNextStep() {
  const router = useRouter();
  const mode = useOnboardingStore((s) => s.mode);
  return (from: StepId) => {
    const steps = stepsFor(mode);
    const next = steps[steps.indexOf(from) + 1];
    if (next) router.push(`/(onboarding)/${next}`);
  };
}
