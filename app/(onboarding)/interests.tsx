import { useState } from 'react';
import { Text } from 'react-native';
import { ChoiceTile } from '../../src/components/ui';
import { CATEGORIES } from '../../src/content';
import {
  OnboardingStep,
  ONBOARDING,
  TextLink,
  TileGrid,
  useNextStep,
  useOnboardingStore,
} from '../../src/features/onboarding';
import { useTheme } from '../../src/theme';

const I = ONBOARDING.interests;
const PER_PAGE = 4; // at most 4–5 tiles on a screen (Hick's Law)
const PAGES = Math.ceil(CATEGORIES.length / PER_PAGE);

/** Favourite worlds. Their words come first in practice. Optional. */
export default function Interests() {
  const next = useNextStep();
  const { colors, font } = useTheme();
  const { draft, toggleInterest } = useOnboardingStore();
  const [page, setPage] = useState(0);
  const shown = CATEGORIES.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const last = page === PAGES - 1;

  return (
    <OnboardingStep
      step="interests"
      title={I.title(draft.name.trim() || 'your child')}
      say={I.say}
      hint={I.hint}
      onNext={() => next('interests')}
    >
      <TileGrid>
        {shown.map((c) => (
          <ChoiceTile
            key={c.id}
            label={c.label}
            image={c.image}
            selected={draft.interests.includes(c.id)}
            onPress={() => toggleInterest(c.id)}
          />
        ))}
      </TileGrid>
      <Text
        accessibilityLiveRegion="polite"
        style={{
          fontFamily: font.body,
          fontSize: font.size.md,
          color: colors.textMuted,
          textAlign: 'center',
        }}
      >
        {I.picked(draft.interests.length)}
      </Text>
      <TextLink
        label={last ? I.back : `${I.more} (${page + 2} of ${PAGES})`}
        onPress={() => setPage(last ? 0 : page + 1)}
      />
    </OnboardingStep>
  );
}
