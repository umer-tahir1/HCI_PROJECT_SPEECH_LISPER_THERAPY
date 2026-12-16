import { useState } from 'react';
import { Text } from 'react-native';
import { ChoiceTile } from '../../src/components/ui';
import { avatarImage } from '../../src/features/child';
import {
  Field,
  Notice,
  OnboardingStep,
  ONBOARDING,
  TileGrid,
  useNextStep,
  useOnboardingStore,
} from '../../src/features/onboarding';
import { useTheme } from '../../src/theme';

const C = ONBOARDING.childName;
/** Four animal friends to pick from (at most 4–5 choices per screen). */
const AVATAR_CHOICES = [
  { id: 'fox', label: 'Fox' },
  { id: 'panda', label: 'Panda' },
  { id: 'owl', label: 'Owl' },
  { id: 'bunny', label: 'Bunny' },
];

export default function ChildName() {
  const next = useNextStep();
  const { draft, setName, setAvatar } = useOnboardingStore();
  const [tip, setTip] = useState<string | null>(null);
  const { colors, font, spacing } = useTheme();

  return (
    <OnboardingStep
      step="child-name"
      title={C.title}
      say={C.say}
      onNext={() => {
        if (!draft.name.trim()) return setTip(C.needName);
        setTip(null);
        next('child-name');
      }}
    >
      <Field
        label={C.nameLabel}
        value={draft.name}
        onChangeText={(t) => {
          setName(t);
          if (t.trim()) setTip(null);
        }}
        autoCapitalize="words"
        autoComplete="off"
        maxLength={24}
        returnKeyType="done"
      />
      {tip ? <Notice kind="tip">{tip}</Notice> : null}
      <Text
        style={{
          fontFamily: font.body,
          fontSize: font.size.md,
          color: colors.text,
          marginTop: spacing(1),
        }}
      >
        {C.avatarLabel}
      </Text>
      <TileGrid>
        {AVATAR_CHOICES.map((a) => (
          <ChoiceTile
            key={a.id}
            label={a.label}
            image={avatarImage(a.id)}
            selected={draft.avatar === a.id}
            onPress={() => setAvatar(a.id)}
          />
        ))}
      </TileGrid>
    </OnboardingStep>
  );
}
