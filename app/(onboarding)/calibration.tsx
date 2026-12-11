import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { MicButton } from '../../src/components/ui';
import {
  Notice,
  OnboardingStep,
  ONBOARDING,
  TextLink,
  useNextStep,
  useOnboardingStore,
} from '../../src/features/onboarding';
import { services } from '../../src/services';
import { useTheme } from '../../src/theme';

const C = ONBOARDING.calibration;
const LISTEN_MS = 3000;

type Phase = 'idle' | 'listening' | 'done' | 'no-mic';

/** Asks for the microphone, then measures how quiet the room is (sets baselineVolume). */
export default function Calibration() {
  const next = useNextStep();
  const { colors, font, spacing } = useTheme();
  const setCalibration = useOnboardingStore((s) => s.setCalibration);
  const [phase, setPhase] = useState<Phase>('idle');
  const [volume, setVolume] = useState(0);

  // Stop listening if the grown-up leaves the screen.
  useFocusEffect(useCallback(() => () => services.stt.stop(), []));
  useEffect(() => services.stt.onVolume(setVolume), []);

  const start = async () => {
    if (phase === 'listening') return;
    services.tts.stop(); // Sprout must be quiet while we listen
    const allowed = await services.stt.requestPermission().catch(() => false);
    if (!allowed) {
      setCalibration(0, true); // practice still works: a grown-up taps the answers
      setPhase('no-mic');
      return;
    }
    setPhase('listening');
    try {
      const { baselineVolume } = await services.stt.calibrate(LISTEN_MS);
      setCalibration(baselineVolume, false);
    } catch {
      setCalibration(0, false);
    }
    setPhase('done');
  };

  const finished = phase === 'done' || phase === 'no-mic';
  return (
    <OnboardingStep
      step="calibration"
      title={C.title}
      say={C.say}
      hint={C.body}
      mood={phase === 'listening' ? 'thinking' : finished ? 'cheer' : 'happy'}
      showNext={finished}
      onNext={() => next('calibration')}
    >
      <View style={{ alignItems: 'center', gap: spacing(2) }}>
        <MicButton
          listening={phase === 'listening'}
          volume={volume}
          disabled={phase === 'listening' || finished}
          onPress={start}
        />
        <Text
          accessibilityLiveRegion="polite"
          style={{ fontFamily: font.heading, fontSize: font.size.lg, color: colors.text }}
        >
          {phase === 'listening' ? C.listening : phase === 'idle' ? C.start : ''}
        </Text>
      </View>
      {phase === 'done' ? (
        <Notice kind="info" icon="✅">
          {C.done}
        </Notice>
      ) : null}
      {phase === 'no-mic' ? <Notice kind="tip">{C.noMic}</Notice> : null}
      {phase === 'idle' ? (
        <TextLink
          label={C.skip}
          onPress={() => {
            setCalibration(0, false);
            next('calibration');
          }}
        />
      ) : null}
    </OnboardingStep>
  );
}
