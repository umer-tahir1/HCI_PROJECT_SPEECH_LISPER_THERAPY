import { type Href, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BigButton, Celebration, Mascot } from '../../src/components/ui';
import { Avatar } from '../../src/features/child';
import {
  buildChild,
  Notice,
  ONBOARDING,
  type OnboardingDraft,
  sayNow,
  useOnboardingStore,
} from '../../src/features/onboarding';
import { services } from '../../src/services';
import { useChildStore } from '../../src/store/childStore';
import { useTheme } from '../../src/theme';

const R = ONBOARDING.ready;

/** Saves the child and makes them the one who plays now. */
async function createChild(draft: OnboardingDraft): Promise<void> {
  const { child, settings } = buildChild(draft);
  const created = await services.children.create(child, settings);
  await useChildStore.getState().load();
  useChildStore.getState().setActiveChild(created.id);
}

/** Saves the child, celebrates, then goes to the child's Home. */
export default function Ready() {
  const router = useRouter();
  const { colors, font, spacing } = useTheme();
  const draft = useOnboardingStore((s) => s.draft);
  const mode = useOnboardingStore((s) => s.mode);
  const [state, setState] = useState<'saving' | 'done' | 'failed'>('saving');
  const [tip, setTip] = useState<string | null>(null);
  const name = draft.name.trim() || 'Your child';

  const run = useCallback(() => {
    createChild(draft).then(
      () => {
        setState('done');
        if (draft.sensory?.soundOn ?? true) sayNow(R.say(name));
      },
      (e: unknown) => {
        setTip(e instanceof Error ? e.message : String(e));
        setState('failed');
      },
    );
  }, [draft, name]);

  // Save once when the screen opens; "Try again" runs it again.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    run();
  }, [run]);

  // Forget the draft once this screen is gone, so the next child starts fresh.
  useEffect(() => () => useOnboardingStore.getState().start('new'), []);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background, padding: spacing(5), gap: spacing(5) }}
    >
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing(4) }}>
        {state === 'saving' ? (
          <>
            <Mascot mood="thinking" size={96} />
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.text }}>
              {R.making}
            </Text>
          </>
        ) : (
          <>
            <Mascot mood={state === 'done' ? 'cheer' : 'calm'} size={96} />
            <Avatar id={draft.avatar} size={120} />
            {state === 'done' ? (
              <Text
                accessibilityRole="header"
                style={{
                  fontFamily: font.heading,
                  fontSize: font.size.xxl,
                  lineHeight: font.size.xxl * 1.25,
                  color: colors.text,
                  textAlign: 'center',
                }}
              >
                {R.title(name)}
              </Text>
            ) : (
              <Notice kind="tip">{tip ?? ''}</Notice>
            )}
          </>
        )}
      </View>
      {state === 'done' ? (
        <BigButton
          label={R.start}
          size="xl"
          onPress={() => {
            services.tts.stop();
            // Adding a child started in the grown-up area: go back to the Home underneath, so
            // the grown-up area closes and locks again (back must not reopen it without the gate).
            if (mode === 'add') router.dismissTo('/(child)/home' as Href);
            else router.replace('/(child)/home' as Href);
          }}
          accessibilityLabel={R.start}
        />
      ) : state === 'failed' ? (
        <BigButton
          label={R.retry}
          size="lg"
          onPress={() => {
            setState('saving');
            run();
          }}
          accessibilityLabel={R.retry}
        />
      ) : null}
      <Celebration visible={state === 'done'} intensity="big" />
    </SafeAreaView>
  );
}
