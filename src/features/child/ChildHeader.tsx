import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { BigButton } from '../../components/ui';
import { useTheme } from '../../theme';

/** The same top bar on every child screen: Home on the left, the title in the middle. */
export function ChildHeader({ title }: { title: string }) {
  const router = useRouter();
  const { colors, font, spacing, touch } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(3) }}>
      <BigButton
        icon={<Text style={{ fontSize: font.size.xl }}>🏠</Text>}
        size="lg" // 88 dp for ages 1-5 (Fitts's Law)
        variant="soft"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/(child)/home'))}
        accessibilityLabel="Back to home"
      />
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{
          flex: 1,
          fontFamily: font.heading,
          fontSize: font.size.xl,
          color: colors.text,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
      {/* Keeps the title centred. */}
      <View style={{ width: touch.child }} />
    </View>
  );
}
