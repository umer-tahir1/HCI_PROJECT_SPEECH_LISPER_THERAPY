import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { ParentalGateProps } from '../../types';
import { BigButton } from './BigButton';
import { makeGateQuestion } from './parentalGateQuestion';

// Simple adult question. Wrong answers just show a calm message and a new question.
export function ParentalGate({ onPass, onCancel }: ParentalGateProps) {
  const { colors, font, spacing } = useTheme();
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
      <Text
        accessibilityRole="header"
        style={{ fontFamily: font.heading, fontSize: font.size.xl, color: colors.text }}
      >
        Grown-ups only
      </Text>
      <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.textMuted }}>
        Please answer to continue.
      </Text>
      <Text
        accessibilityLabel={`Question: ${q.prompt.replace('×', 'times').replace('=', 'equals')}`}
        style={{ fontFamily: font.heading, fontSize: font.size.xxl, color: colors.text }}
      >
        {q.prompt}
      </Text>
      {missed ? (
        <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.textMuted }}>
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
