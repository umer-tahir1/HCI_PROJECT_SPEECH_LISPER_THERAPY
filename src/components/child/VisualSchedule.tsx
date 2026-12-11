import { Image, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { ScheduleStep, VisualScheduleProps } from '../../types';
import { CHILD_IMAGES } from './images';

export const SCHEDULE_LABELS: Record<ScheduleStep, string> = {
  warmup: 'Warm up',
  practice: 'Practice',
  break: 'Break',
  reward: 'Prize',
};

const ICONS: Record<ScheduleStep, number> = {
  warmup: CHILD_IMAGES.wave,
  practice: CHILD_IMAGES.mic,
  break: CHILD_IMAGES.tea,
  reward: CHILD_IMAGES.gift,
};

/**
 * Pass `current={-1}` for a preview with no step highlighted (Home).
 * What happens in a session, in order, always at the top (predictability, HCI rule 7 + 13).
 * Pictures for non-readers; done steps fade, the current step is outlined and bigger.
 */
export function VisualSchedule({ steps, current }: VisualScheduleProps) {
  const { colors, font, radius, spacing } = useTheme();
  const now = steps[current];
  const next = steps[current + 1];
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={
        current < 0
          ? `Plan: ${steps.map((s) => SCHEDULE_LABELS[s]).join(', ')}`
          : `Plan: ${steps.map((s) => SCHEDULE_LABELS[s]).join(', ')}. Now: ${
              now ? SCHEDULE_LABELS[now] : 'done'
            }${next ? `. Next: ${SCHEDULE_LABELS[next]}` : ''}`
      }
      style={{ flexDirection: 'row', gap: spacing(1) }}
    >
      {steps.map((step, i) => {
        const active = i === current;
        const done = i < current;
        return (
          <View
            key={step}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: spacing(1),
              borderRadius: radius.md,
              borderWidth: active ? 3 : 0,
              borderColor: colors.primary,
              backgroundColor: active ? colors.surface : 'transparent',
              opacity: done ? 0.45 : 1,
            }}
          >
            <Image
              source={ICONS[step]}
              style={{ width: active ? 34 : 26, height: active ? 34 : 26 }}
              resizeMode="contain"
            />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={{
                fontFamily: active ? font.heading : font.body,
                fontSize: font.size.sm - 2,
                color: colors.text,
              }}
            >
              {SCHEDULE_LABELS[step]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
