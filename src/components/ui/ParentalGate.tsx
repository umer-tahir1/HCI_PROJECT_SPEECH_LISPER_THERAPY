import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../../theme';
import type { ParentalGateProps } from '../../types';
import { BigButton } from './BigButton';
import { isRightAnswer, makeGateQuestion } from './parentalGateQuestion';

const LOCK = require('../../../assets/rewards/locked.png');

/**
 * Simple adult question. The answer is typed, so a child cannot get in by tapping around.
 * A wrong answer just shows a calm message and a new question.
 */
export function ParentalGate({ onPass, onCancel }: ParentalGateProps) {
  const { colors, font, radius, spacing, touch } = useTheme();
  const [q, setQ] = useState(() => makeGateQuestion());
  const [typed, setTyped] = useState('');
  const [missed, setMissed] = useState(false);

  const check = () => {
    if (isRightAnswer(typed, q.answer)) {
      onPass();
    } else {
      setMissed(true);
      setTyped('');
      setQ(makeGateQuestion());
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing(6),
          gap: spacing(4),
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
          Please type the answer to continue.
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
          <TextInput
            value={typed}
            onChangeText={setTyped}
            onSubmitEditing={check}
            keyboardType="number-pad"
            returnKeyType="done"
            maxLength={3}
            accessibilityLabel="Your answer"
            style={{
              width: touch.min * 2,
              minHeight: touch.min,
              borderRadius: radius.md,
              borderWidth: 2,
              borderColor: colors.primary,
              backgroundColor: colors.surface,
              textAlign: 'center',
              fontFamily: font.heading,
              fontSize: font.size.lg,
              color: colors.text,
            }}
          />
          <BigButton
            label="OK"
            size="md"
            disabled={!typed.trim()}
            onPress={check}
            accessibilityLabel="Check the answer"
          />
        </View>
        <BigButton
          label="Back"
          variant="soft"
          size="md"
          onPress={onCancel}
          accessibilityLabel="Go back"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
