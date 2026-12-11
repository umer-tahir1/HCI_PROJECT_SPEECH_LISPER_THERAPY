import type { Href } from 'expo-router';
import { useRouter } from 'expo-router';
import { type ReactNode, type Ref, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SPROUT_IMAGES } from '../../components/child/images';
import { fontFamilies, useTheme } from '../../theme';
import { useChildStore } from '../../store/childStore';
import { AUTH } from './strings';

/**
 * Page frame for the grown-up forms: Sprout on top, a title, then the form.
 * The page scrolls above the keyboard, and buttons work with the keyboard open.
 */
export function AuthFrame(props: { title: string; intro: string; children: ReactNode }) {
  const { colors, font, spacing } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            padding: spacing(5),
            gap: spacing(4),
          }}
        >
          <View style={{ alignItems: 'center', gap: spacing(2) }}>
            <Image
              source={SPROUT_IMAGES[2]}
              style={{ width: 96, height: 96 }}
              accessibilityIgnoresInvertColors
              accessible={false}
            />
            <Text
              accessibilityRole="header"
              style={{
                fontFamily: font.heading,
                fontSize: font.size.xl,
                lineHeight: font.size.xl * 1.3,
                color: colors.text,
                textAlign: 'center',
              }}
            >
              {props.title}
            </Text>
            <Text
              style={{
                fontFamily: font.body,
                fontSize: font.size.md,
                color: colors.textMuted,
                textAlign: 'center',
              }}
            >
              {props.intro}
            </Text>
          </View>
          {props.children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** A labelled text box. Passwords get a Show / Hide button. */
export function Field(
  props: {
    label: string;
    hint?: string;
    password?: boolean;
    inputRef?: Ref<TextInputInstance>;
  } & Omit<TextInputProps, 'secureTextEntry' | 'style'>,
) {
  const { label, hint, password, inputRef, ...input } = props;
  const { colors, font, radius, spacing, touch } = useTheme();
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  return (
    <View style={{ gap: spacing(1) }}>
      <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.text }}>
        {label}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: touch.min,
          borderRadius: radius.md,
          borderWidth: 2,
          borderColor: focused ? colors.primary : colors.border,
          backgroundColor: colors.surface,
        }}
      >
        <TextInput
          {...input}
          ref={inputRef}
          accessibilityLabel={label}
          accessibilityHint={hint}
          secureTextEntry={password && !shown}
          placeholderTextColor={colors.textMuted}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={{
            flex: 1,
            minHeight: touch.min,
            paddingHorizontal: spacing(4),
            fontFamily: font.body,
            fontSize: font.size.md,
            color: colors.text,
          }}
        />
        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={shown ? 'Hide password' : 'Show password'}
            onPress={() => setShown((s) => !s)}
            style={{
              minHeight: touch.min,
              minWidth: touch.min,
              paddingHorizontal: spacing(3),
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.primary }}>
              {shown ? AUTH.hide : AUTH.show}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {hint ? (
        <Text style={{ fontFamily: font.body, fontSize: font.size.sm, color: colors.textMuted }}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * A kind message box. `tip` (warm yellow) is for "please fix this"; `info` (calm blue) is for
 * good news. Never red.
 */
export function Notice({
  kind,
  icon,
  children,
}: {
  kind: 'tip' | 'info';
  icon?: string;
  children: string;
}) {
  const { colors, font, radius, spacing } = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={{
        flexDirection: 'row',
        gap: spacing(3),
        alignItems: 'center',
        padding: spacing(4),
        borderRadius: radius.md,
        backgroundColor: kind === 'tip' ? colors.gentle : colors.calm,
      }}
    >
      <Text style={{ fontSize: font.size.lg }}>{icon ?? (kind === 'tip' ? '💡' : '💌')}</Text>
      <Text style={{ flex: 1, fontFamily: font.body, fontSize: font.size.md, color: colors.text }}>
        {children}
      </Text>
    </View>
  );
}

/** A plain text link with a full-size touch area. */
export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors, font, touch } = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: touch.min,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text
        style={{
          fontFamily: fontFamilies.bodyBold,
          fontSize: font.size.md,
          color: colors.primary,
          textDecorationLine: 'underline',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** After sign-up or sign-in: set up a child if there is none yet, else go to Home (§4.7). */
export function useAfterAuth() {
  const router = useRouter();
  return async () => {
    await useChildStore.getState().load();
    const hasChild = useChildStore.getState().children.length > 0;
    router.replace((hasChild ? '/(child)/home' : '/(onboarding)/privacy') as Href);
  };
}
