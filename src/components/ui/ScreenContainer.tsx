import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnimatedBackground } from './AnimatedBackground';
import type { ScreenContainerProps } from '../../types';

// Placeholder body: Phase 1 step 5 / Phase 3 polish. Props are a frozen contract.
export function ScreenContainer(props: ScreenContainerProps) {
  const body = props.scroll ? <ScrollView contentContainerStyle={{ flexGrow: 1 }}>{props.children}</ScrollView> : <View style={{ flex: 1 }}>{props.children}</View>;
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <AnimatedBackground variant={props.background} />
      {body}
    </SafeAreaView>
  );
}
