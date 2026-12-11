import { View } from 'react-native';
import {
  OnboardingStep,
  ONBOARDING,
  sensoryDefaults,
  useNextStep,
  useOnboardingStore,
} from '../../src/features/onboarding';
import { Section, SettingChoice } from '../../src/features/parent';

const S = ONBOARDING.sensory;

/** Sound, music, movement and colours. Starts from the track's defaults (tracks.ts). */
export default function Sensory() {
  const next = useNextStep();
  const { draft, setSensory } = useOnboardingStore();
  const s = draft.sensory ?? sensoryDefaults(draft.track ?? 'general');
  const onOff = [
    { value: 'on', label: S.on },
    { value: 'off', label: S.off },
  ];
  return (
    <OnboardingStep
      step="sensory"
      title={S.title}
      say={S.say}
      hint={S.hint}
      mood="calm"
      onNext={() => {
        setSensory(s); // keep the defaults even if nothing was changed
        next('sensory');
      }}
    >
      <Section>
        <View style={{ gap: 16 }}>
          <SettingChoice
            label={`🔊 ${S.sound}`}
            value={s.soundOn ? 'on' : 'off'}
            options={onOff}
            onChange={(v) => setSensory({ soundOn: v === 'on' })}
          />
          <SettingChoice
            label={`🎵 ${S.music}`}
            value={s.musicOn ? 'on' : 'off'}
            options={onOff}
            onChange={(v) => setSensory({ musicOn: v === 'on' })}
          />
          <SettingChoice
            label={`✨ ${S.motion}`}
            value={s.animationLevel}
            options={[
              { value: 'full', label: S.full },
              { value: 'reduced', label: S.reduced },
              { value: 'none', label: S.none },
            ]}
            onChange={(v) => setSensory({ animationLevel: v })}
          />
          <SettingChoice
            label={`🎨 ${S.colours}`}
            value={s.visualIntensity}
            options={[
              { value: 'bright', label: S.bright },
              { value: 'soft', label: S.soft },
            ]}
            onChange={(v) => setSensory({ visualIntensity: v })}
          />
        </View>
      </Section>
    </OnboardingStep>
  );
}
