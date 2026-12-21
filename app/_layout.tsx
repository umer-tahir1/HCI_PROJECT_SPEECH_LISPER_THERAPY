import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2';
import { Nunito_400Regular, Nunito_700Bold } from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Platform, View } from 'react-native';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '../src/store/authStore';
import { useBootstrap } from '../src/store/bootstrap';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Baloo2_700Bold, Nunito_400Regular, Nunito_700Bold });
  const authReady = useAuthStore((s) => s.ready);
  useBootstrap();

  // Keep the splash up until fonts and the first sign-in check are done (a font error must not block the app).
  const ready = (fontsLoaded || !!fontError) && authReady;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <View
      style={
        Platform.OS === 'web'
          ? { flex: 1, width: '100%', maxWidth: 440, alignSelf: 'center', overflow: 'hidden' }
          : { flex: 1 }
      }
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }} />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </View>
  );
}
