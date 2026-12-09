import { Redirect } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';
import { useChildStore } from '../src/store/childStore';

/** Master plan §4.7: no user → onboarding; user without a child → child setup; else Home. */
export default function Index() {
  const userId = useAuthStore((s) => s.userId);
  const hasChild = useChildStore((s) => s.children.length > 0);
  const loaded = useChildStore((s) => s.loaded);

  if (!userId) return <Redirect href="/(onboarding)/splash" />;
  if (!loaded) return null; // children are still being read from the phone
  if (!hasChild) return <Redirect href="/(onboarding)/child-name" />;
  return <Redirect href="/(child)/home" />;
}
