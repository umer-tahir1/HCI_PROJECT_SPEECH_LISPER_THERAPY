import { Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { ChildStats, TargetSound } from '../../types';
import { percent } from './format';
import { SOUND_LABELS } from './strings';

/**
 * Accuracy per sound and overall as a meter list: name, bar, figure. One hue; the number is
 * always written, so colour is never the only cue.
 */
export function SoundMeters({
  stats,
  sounds,
  practised,
}: {
  stats: ChildStats;
  sounds: TargetSound[];
  /** Sounds tried at least once. Others show "not practised yet" instead of 0%. */
  practised?: Set<TargetSound>;
}) {
  const { colors, font, radius, spacing } = useTheme();
  const rows = [
    ...sounds.map((s) => ({
      key: s,
      label: SOUND_LABELS[s],
      value: stats.accuracyBySound[s],
      tried: !practised || practised.has(s),
    })),
    {
      key: 'all',
      label: 'All words',
      value: stats.accuracyOverall,
      tried: stats.sessionsCount > 0,
    },
  ];
  return (
    <View style={{ gap: spacing(3) }}>
      {rows.map((r) => (
        <View
          key={r.key}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={
            r.tried
              ? `${r.label}: ${percent(r.value)} said clearly`
              : `${r.label}: not practised yet`
          }
          accessibilityValue={{ min: 0, max: 100, now: Math.round(r.value * 100) }}
          style={{ gap: spacing(1) }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.text }}>
              {r.label}
            </Text>
            <Text
              style={{
                fontFamily: r.tried ? font.heading : font.body,
                fontSize: font.size.md,
                color: r.tried ? colors.text : colors.textMuted,
              }}
            >
              {r.tried ? percent(r.value) : 'not practised yet'}
            </Text>
          </View>
          <View
            style={{
              height: 12,
              borderRadius: radius.sm,
              backgroundColor: colors.border,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: `${r.tried ? Math.round(r.value * 100) : 0}%`,
                height: '100%',
                borderRadius: radius.sm,
                backgroundColor: colors.primary,
              }}
            />
          </View>
        </View>
      ))}
    </View>
  );
}
