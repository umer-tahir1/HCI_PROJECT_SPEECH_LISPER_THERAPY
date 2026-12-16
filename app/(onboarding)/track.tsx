import { Text } from 'react-native';
import { ChoiceTile } from '../../src/components/ui';
import {
  OnboardingStep,
  ONBOARDING,
  TileGrid,
  useNextStep,
  useOnboardingStore,
} from '../../src/features/onboarding';
import { useTheme } from '../../src/theme';

const T = ONBOARDING.track;

/** Lisp / autism / both / not sure. Picking one also picks the matching sensory defaults. */
export default function TrackStep() {
  const next = useNextStep();
  const { colors, font, radius, spacing } = useTheme();
  const { draft, setTrack } = useOnboardingStore();
  const picked = T.options.find((o) => o.value === draft.track);
  return (
    <OnboardingStep
      step="track"
      title={T.title(draft.name.trim() || 'your child')}
      say={T.say}
      hint={T.hint}
      nextDisabled={!draft.track}
      onNext={() => next('track')}
    >
      <TileGrid>
        {T.options.map((o) => (
          <ChoiceTile
            key={o.value}
            label={o.label}
            emoji={o.emoji}
            selected={draft.track === o.value}
            onPress={() => setTrack(o.value)}
          />
        ))}
      </TileGrid>
      {picked ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{
            padding: spacing(4),
            borderRadius: radius.md,
            backgroundColor: colors.surface,
            borderWidth: 2,
            borderColor: colors.border,
            fontFamily: font.body,
            fontSize: font.size.md,
            color: colors.text,
          }}
        >
          {picked.about}
        </Text>
      ) : null}
    </OnboardingStep>
  );
}
