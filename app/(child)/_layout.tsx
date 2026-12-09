import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';

export default function ChildLayout() {
  const ready = useAuthStore((s) => s.ready);
  const userId = useAuthStore((s) => s.userId);
  if (ready && !userId) return <Redirect href="/(onboarding)/splash" />;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      {/* No swipe-back out of a session: leaving needs press-and-hold. */}
      <Stack.Screen name="session/index" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
