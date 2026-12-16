import { useState } from 'react';
import { Modal, Text, View } from 'react-native';
import { BigButton, ParentalGate } from '../../src/components/ui';
import { Notice, OnboardingStep, ONBOARDING, useNextStep } from '../../src/features/onboarding';
import { useTheme } from '../../src/theme';

const G = ONBOARDING.gateIntro;

/** Shows where the grown-up corner is and lets the parent try the gate question once. */
export default function GateIntro() {
  const next = useNextStep();
  const { colors, font, radius, spacing } = useTheme();
  const [trying, setTrying] = useState(false);
  const [passed, setPassed] = useState(false);

  return (
    <OnboardingStep
      step="gate-intro"
      title={G.title}
      say={G.say}
      hint={G.body}
      mood="calm"
      onNext={() => next('gate-intro')}
    >
      <View style={{ alignItems: 'center' }} importantForAccessibility="no-hide-descendants">
        {/* A picture of the grown-ups button from the home screen. */}
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: radius.lg,
            borderWidth: 2,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: font.size.xl }}>👪</Text>
        </View>
      </View>
      {passed ? (
        <Notice kind="info" icon="✅">
          {G.passed}
        </Notice>
      ) : (
        <BigButton
          label={G.tryIt}
          size="md"
          variant="soft"
          onPress={() => setTrying(true)}
          accessibilityLabel={G.tryIt}
        />
      )}
      <Modal visible={trying} animationType="fade" onRequestClose={() => setTrying(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: spacing(6) }}>
          <ParentalGate
            onPass={() => {
              setTrying(false);
              setPassed(true);
            }}
            onCancel={() => setTrying(false)}
          />
        </View>
      </Modal>
    </OnboardingStep>
  );
}
