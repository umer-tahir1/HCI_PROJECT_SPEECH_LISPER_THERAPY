import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { BigButton, ScreenContainer } from '../../src/components/ui';
import { avatarEmoji } from '../../src/features/child';
import { useOnboardingStore } from '../../src/features/onboarding';
import { BodyText, ParentHeader, Section, TRACK_LABELS } from '../../src/features/parent';
import { useChildStore } from '../../src/store/childStore';
import { useTheme } from '../../src/theme';

/** All children of this account. Pick who plays next, or open a child's details. */
export default function Children() {
  const router = useRouter();
  const { colors, font, spacing } = useTheme();
  const { children, activeChildId, setActiveChild } = useChildStore();

  return (
    <ScreenContainer scroll>
      <View style={{ gap: spacing(4), paddingBottom: spacing(6) }}>
        <ParentHeader title="Children" />
        {children.map((c) => {
          const playing = c.id === activeChildId;
          return (
            <Section key={c.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(3) }}>
                <Text style={{ fontSize: 40 }} importantForAccessibility="no">
                  {avatarEmoji(c.avatar)}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontFamily: font.heading, fontSize: font.size.lg, color: colors.text }}
                  >
                    {c.name}
                    {playing ? '  · playing now' : ''}
                  </Text>
                  <BodyText muted>
                    Age {c.ageBand} · {TRACK_LABELS[c.track]}
                  </BodyText>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: spacing(2) }}>
                <View style={{ flex: 1 }}>
                  <BigButton
                    label={playing ? 'Playing' : 'Play as'}
                    size="md"
                    variant={playing ? 'secondary' : 'primary'}
                    disabled={playing}
                    onPress={() => setActiveChild(c.id)}
                    accessibilityLabel={playing ? `${c.name} is playing now` : `Play as ${c.name}`}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <BigButton
                    label="Details"
                    size="md"
                    variant="soft"
                    onPress={() => router.push(`/(parent)/child/${c.id}`)}
                    accessibilityLabel={`Details for ${c.name}`}
                  />
                </View>
              </View>
            </Section>
          );
        })}
        <BigButton
          label="Add a child"
          icon={<Text style={{ fontSize: font.size.lg }}>➕</Text>}
          size="md"
          variant="soft"
          onPress={() => {
            useOnboardingStore.getState().start('add');
            router.push('/(onboarding)/child-name');
          }}
          accessibilityLabel="Add a child"
        />
      </View>
    </ScreenContainer>
  );
}
