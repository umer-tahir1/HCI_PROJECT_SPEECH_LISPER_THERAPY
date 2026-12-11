import { Redirect, Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { ParentalGate } from '../../src/components/ui';
import { useAuthStore } from '../../src/store/authStore';

/** Everything in the parent area sits behind the Parental Gate (asked each time you enter). */
export default function ParentLayout() {
  const router = useRouter();
  const ready = useAuthStore((s) => s.ready);
  const userId = useAuthStore((s) => s.userId);
  const [passed, setPassed] = useState(false);

  if (ready && !userId) return <Redirect href="/(onboarding)/splash" />;

  if (!passed) {
    return (
      <ParentalGate
        onPass={() => setPassed(true)}
        onCancel={() => (router.canGoBack() ? router.back() : router.replace('/(child)/home'))}
      />
    );
  }
  return <Stack screenOptions={{ headerShown: false }} />;
}
