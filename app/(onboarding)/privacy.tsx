import { Text, View } from 'react-native';
import { OnboardingStep, ONBOARDING, useNextStep } from '../../src/features/onboarding';
import { Disclaimer } from '../../src/features/parent';
import { useTheme } from '../../src/theme';

const P = ONBOARDING.privacy;

/** The privacy promise and the "practice helper, not a medical tool" disclaimer. */
export default function Privacy() {
  const next = useNextStep();
  const { colors, font, radius, spacing } = useTheme();
  return (
    <OnboardingStep
      step="privacy"
      title={P.title}
      say={P.say}
      mood="calm"
      nextLabel={P.agree}
      onNext={() => next('privacy')}
    >
      {P.points.map((p) => (
        <View
          key={p.emoji}
          accessible
          accessibilityLabel={p.text}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing(3),
            padding: spacing(4),
            borderRadius: radius.lg,
            borderWidth: 2,
            borderColor: colors.border,
            backgroundColor: colors.surface,
          }}
        >
          <Text style={{ fontSize: 32 }}>{p.emoji}</Text>
          <Text
            style={{ flex: 1, fontFamily: font.body, fontSize: font.size.md, color: colors.text }}
          >
            {p.text}
          </Text>
        </View>
      ))}
      <Disclaimer />
    </OnboardingStep>
  );
}
