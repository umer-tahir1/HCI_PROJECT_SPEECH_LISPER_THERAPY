import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import type { ScreenContainerProps } from '../../types';
import { AnimatedBackground } from './AnimatedBackground';

export function ScreenContainer({ children, background, scroll }: ScreenContainerProps) {
  const { spacing, colors } = useTheme();
  const pad = { padding: spacing(4) };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedBackground variant={background} />
      {scroll ? (
        <ScrollView contentContainerStyle={[{ flexGrow: 1 }, pad]}>{children}</ScrollView>
      ) : (
        <View style={[{ flex: 1 }, pad]}>{children}</View>
      )}
    </SafeAreaView>
  );
}
