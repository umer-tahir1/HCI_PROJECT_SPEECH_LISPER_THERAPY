import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { ParentalGateProps } from '../../types';
import { BigButton } from './BigButton';
import { makeGateQuestion } from './parentalGateQuestion';

const LOCK = require('../../../assets/rewards/locked.png');

// Simple adult question. Wrong answers just show a calm message and a new question.
export function ParentalGate({ onPass, onCancel }: ParentalGateProps) {
  const { colors, font, radius, spacing } = useTheme();
  const [q, setQ] = useState(() => makeGateQuestion());
  const [missed, setMissed] = useState(false);

  const pick = (n: number) => {
    if (n === q.answer) {
      onPass();
    } else {
      setMissed(true);
      setQ(makeGateQuestion());
    }
  };

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing(6),
        gap: spacing(5),
        backgroundColor: colors.background,
      }}
    >
      <Image
        source={LOCK}
        style={{ width: 88, height: 88 }}
        resizeMode="contain"
        accessible={false}
      />
      <Text
        accessibilityRole="header"
        style={{ fontFamily: font.heading, fontSize: font.size.xl, color: colors.text }}
      >
        Grown-ups only
      </Text>
      <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.textMuted }}>
        Please answer to continue.
      </Text>
      <View
        style={{
          paddingVertical: spacing(4),
          paddingHorizontal: spacing(8),
          borderRadius: radius.lg,
          borderWidth: 2,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        }}
      >
        <Text
          accessibilityLabel={`Question: ${q.prompt.replace('×', 'times').replace('=', 'equals')}`}
          style={{
            fontFamily: font.heading,
            fontSize: font.size.xxl,
            lineHeight: font.size.xxl * 1.25,
            color: colors.text,
          }}
        >
          {q.prompt}
        </Text>
      </View>
      {missed ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{
            fontFamily: font.body,
            fontSize: font.size.md,
            color: colors.text,
            backgroundColor: colors.gentle,
            paddingVertical: spacing(2),
            paddingHorizontal: spacing(4),
            borderRadius: radius.md,
            overflow: 'hidden',
          }}
        >
          Not quite. Here is a new one.
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', gap: spacing(3) }}>
        {q.options.map((n) => (
          <BigButton
            key={n}
            label={String(n)}
            size="md"
            onPress={() => pick(n)}
            accessibilityLabel={`Answer ${n}`}
          />
        ))}
      </View>
      <BigButton
        label="Back"
        variant="soft"
        size="md"
        onPress={onCancel}
        accessibilityLabel="Go back"
      />
    </View>
  );
}
