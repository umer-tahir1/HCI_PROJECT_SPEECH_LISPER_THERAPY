import { ChoiceTile } from '../../src/components/ui';
import {
  OnboardingStep,
  ONBOARDING,
  TileGrid,
  useNextStep,
  useOnboardingStore,
} from '../../src/features/onboarding';

const A = ONBOARDING.age;

/** Two big tiles. The age band sets button sizes and how much is read aloud. */
export default function Age() {
  const next = useNextStep();
  const { draft, setAgeBand } = useOnboardingStore();
  const name = draft.name.trim() || 'your child';
  return (
    <OnboardingStep
      step="age"
      title={A.title(name)}
      say={A.say(name)}
      nextDisabled={!draft.ageBand}
      onNext={() => next('age')}
    >
      <TileGrid>
        {A.options.map((o) => (
          <ChoiceTile
            key={o.value}
            label={o.label}
            emoji={o.emoji}
            selected={draft.ageBand === o.value}
            onPress={() => setAgeBand(o.value)}
          />
        ))}
      </TileGrid>
    </OnboardingStep>
  );
}
