import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { BigButton } from '../../components/ui';
import { useTheme } from '../../theme';
import { DISCLAIMER } from './strings';

/** Same top bar on every grown-up screen: back on the left, the title beside it. */
export function ParentHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  const router = useRouter();
  const { colors, font, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(3) }}>
      <BigButton
        icon={<Text style={{ fontSize: font.size.lg, color: colors.text }}>←</Text>}
        size="md"
        variant="soft"
        onPress={
          onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/(parent)')))
        }
        accessibilityLabel="Back"
      />
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ flex: 1, fontFamily: font.heading, fontSize: font.size.xl, color: colors.text }}
      >
        {title}
      </Text>
    </View>
  );
}

/** A titled group of content on a white card. */
export function Section({ title, children }: { title?: string; children: ReactNode }) {
  const { colors, font, radius, spacing } = useTheme();
  return (
    <View
      style={{
        gap: spacing(3),
        padding: spacing(4),
        borderRadius: radius.lg,
        borderWidth: 2,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      {title ? (
        <Text
          accessibilityRole="header"
          style={{
            fontFamily: font.heading,
            fontSize: font.size.lg,
            lineHeight: font.size.lg * 1.3,
            color: colors.text,
          }}
        >
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

export function Disclaimer() {
  const { colors, font } = useTheme();
  return (
    <Text
      accessibilityRole="text"
      style={{
        fontFamily: font.body,
        fontSize: font.size.sm,
        color: colors.textMuted,
        textAlign: 'center',
      }}
    >
      {DISCLAIMER}
    </Text>
  );
}

export function BodyText({ children, muted }: { children: ReactNode; muted?: boolean }) {
  const { colors, font } = useTheme();
  return (
    <Text
      style={{
        fontFamily: font.body,
        fontSize: font.size.md,
        color: muted ? colors.textMuted : colors.text,
      }}
    >
      {children}
    </Text>
  );
}

/** An on/off setting. The whole row is the touch target. */
export function SettingSwitch(props: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const { colors, font, spacing, touch } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={props.label}
      accessibilityHint={props.hint}
      accessibilityState={{ checked: props.value }}
      onPress={() => props.onChange(!props.value)}
      style={{ minHeight: touch.min, flexDirection: 'row', alignItems: 'center', gap: spacing(3) }}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.text }}>
          {props.label}
        </Text>
        {props.hint ? (
          <Text style={{ fontFamily: font.body, fontSize: font.size.sm, color: colors.textMuted }}>
            {props.hint}
          </Text>
        ) : null}
      </View>
      <Switch
        value={props.value}
        onValueChange={props.onChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.surface}
        importantForAccessibility="no"
      />
    </Pressable>
  );
}

/** Pick one of a few options (max 4), shown as pills. */
export function SettingChoice<T extends string | number>(props: {
  label: string;
  hint?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const { colors, font, radius, spacing, touch } = useTheme();
  return (
    <View
      style={{ gap: spacing(2) }}
      accessibilityRole="radiogroup"
      accessibilityLabel={props.label}
    >
      <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.text }}>
        {props.label}
      </Text>
      {props.hint ? (
        <Text style={{ fontFamily: font.body, fontSize: font.size.sm, color: colors.textMuted }}>
          {props.hint}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2) }}>
        {props.options.map((o) => {
          const on = o.value === props.value;
          return (
            <Pressable
              key={String(o.value)}
              accessibilityRole="radio"
              accessibilityLabel={`${props.label}: ${o.label}`}
              accessibilityState={{ selected: on }}
              onPress={() => props.onChange(o.value)}
              style={{
                minHeight: touch.min,
                minWidth: touch.min,
                paddingHorizontal: spacing(4),
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: radius.pill,
                borderWidth: 2,
                borderColor: on ? colors.primary : colors.border,
                backgroundColor: on ? colors.primary : colors.surface,
              }}
            >
              <Text
                style={{
                  fontFamily: font.heading,
                  fontSize: font.size.md,
                  color: on ? '#FFFFFF' : colors.text,
                }}
              >
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * A second step for anything that cannot be undone. Nothing happens until the grown-up
 * presses the confirm button; cancel is the safe, first choice.
 */
export function ConfirmCard(props: {
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { colors, font, radius, spacing } = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        gap: spacing(3),
        padding: spacing(4),
        borderRadius: radius.lg,
        borderWidth: 3,
        borderColor: colors.gentle,
        backgroundColor: colors.background,
      }}
    >
      <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.text }}>
        {props.message}
      </Text>
      <BigButton label="Cancel" size="md" onPress={props.onCancel} accessibilityLabel="Cancel" />
      <BigButton
        label={props.confirmLabel}
        size="md"
        variant="soft"
        onPress={props.onConfirm}
        accessibilityLabel={props.confirmLabel}
      />
    </View>
  );
}
