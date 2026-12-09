import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { BigButton, ScreenContainer } from '../../src/components/ui';
import { useChildStore } from '../../src/store/childStore';
import { useTheme } from '../../src/theme';

// PLACEHOLDER (Phase 1). Phase 2 replaces this with the real Home. Keep the same route.
export default function Home() {
  const router = useRouter();
  const { colors, font, spacing } = useTheme();
  const { activeChild, children, setActiveChild } = useChildStore();

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
        <BigButton
          icon={<Text style={{ fontSize: font.size.lg }}>👪</Text>}
          size="md"
          variant="soft"
          onPress={() => router.push('/(parent)')}
          accessibilityLabel="Grown-ups area"
        />
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing(4) }}>
        <Text style={{ fontFamily: font.heading, fontSize: font.size.xxl, color: colors.text }}>
          {activeChild ? `Hi ${activeChild.name}!` : 'Hi!'}
        </Text>
        {/* Dev-only: pick which mock child to play as (Phase 2 builds the real switcher). */}
        {__DEV__ ? (
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: spacing(2),
              justifyContent: 'center',
            }}
          >
            {children.map((c) => (
              <BigButton
                key={c.id}
                label={`${c.name} · ${c.track}`}
                size="md"
                variant={c.id === activeChild?.id ? 'secondary' : 'soft'}
                onPress={() => setActiveChild(c.id)}
                accessibilityLabel={`Play as ${c.name}, ${c.track} track`}
              />
            ))}
          </View>
        ) : null}
      </View>

      <View style={{ paddingBottom: spacing(6) }}>
        <BigButton
          label="Play"
          icon={<Text style={{ fontSize: font.size.xl }}>▶️</Text>}
          size="xl"
          onPress={() => router.push('/(child)/session')}
          accessibilityLabel="Play"
        />
      </View>
    </ScreenContainer>
  );
}
