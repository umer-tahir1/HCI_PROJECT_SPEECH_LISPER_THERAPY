import { Redirect, Stack } from 'expo-router';
import { useBackgroundMusic } from '../../src/features/child';
import { useAuthStore } from '../../src/store/authStore';

export default function ChildLayout() {
  const ready = useAuthStore((s) => s.ready);
  const userId = useAuthStore((s) => s.userId);
  useBackgroundMusic(); // soft music when "Music" is on (not in sessions or Calm)
  if (ready && !userId) return <Redirect href="/(onboarding)/splash" />;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      {/* No swipe-back out of a session: leaving needs press-and-hold. */}
      <Stack.Screen name="session/index" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
