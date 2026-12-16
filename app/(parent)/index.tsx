import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { BigButton, ScreenContainer } from '../../src/components/ui';
import { avatarEmoji } from '../../src/features/child';
import {
  BodyText,
  Disclaimer,
  ParentHeader,
  Section,
  StatsPanel,
  TRACK_LABELS,
  useChildStats,
} from '../../src/features/parent';
import { useChildProgress } from '../../src/features/rewards';
import { useChildStore } from '../../src/store/childStore';
import { useTheme } from '../../src/theme';

/** Grown-ups' dashboard for the child who is playing now. */
export default function Dashboard() {
  const router = useRouter();
  const { colors, font, spacing } = useTheme();
  const child = useChildStore((s) => s.activeChild);
  const stats = useChildStats(child?.id);
  const progress = useChildProgress(child?.id);

  return (
    <ScreenContainer scroll>
      <View style={{ gap: spacing(4), paddingBottom: spacing(6) }}>
        <ParentHeader title="Grown-ups" onBack={() => router.replace('/(child)/home')} />

        {child ? (
          <Section>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(3) }}>
              <Text style={{ fontSize: 40 }} importantForAccessibility="no">
                {avatarEmoji(child.avatar)}
              </Text>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontFamily: font.heading, fontSize: font.size.lg, color: colors.text }}
                >
                  {child.name}
                </Text>
                <BodyText muted>{TRACK_LABELS[child.track]}</BodyText>
              </View>
            </View>
            <BigButton
              label="Switch child"
              size="md"
              variant="soft"
              onPress={() => router.push('/(parent)/children')}
              accessibilityLabel="Switch child or see all children"
            />
          </Section>
        ) : (
          <BodyText>No child yet.</BodyText>
        )}

        {child && stats ? (
          <StatsPanel stats={stats} track={child.track} words={progress.words} />
        ) : null}

        <View style={{ gap: spacing(3) }}>
          <BigButton
            label="Settings"
            icon={<Text style={{ fontSize: font.size.lg }}>⚙️</Text>}
            size="md"
            onPress={() => router.push('/(parent)/settings')}
            accessibilityLabel={`Settings for ${child?.name ?? 'this child'}`}
          />
          <BigButton
            label="Children"
            icon={<Text style={{ fontSize: font.size.lg }}>👧</Text>}
            size="md"
            variant="soft"
            onPress={() => router.push('/(parent)/children')}
            accessibilityLabel="All children"
          />
          <BigButton
            label="Account"
            icon={<Text style={{ fontSize: font.size.lg }}>👤</Text>}
            size="md"
            variant="soft"
            onPress={() => router.push('/(parent)/account')}
            accessibilityLabel="Account and sign out"
          />
        </View>
        <Disclaimer />
      </View>
    </ScreenContainer>
  );
}
