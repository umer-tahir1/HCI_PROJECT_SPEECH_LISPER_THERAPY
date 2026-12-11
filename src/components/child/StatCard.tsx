import { Text, View } from 'react-native';
import { useTheme } from '../../theme';

export interface StatCardProps {
  label: string;
  value: string;
  /** Optional small emoji shown before the value. */
  icon?: string;
  /** Optional one-line explanation under the label. */
  hint?: string;
}

/** One number for the parent dashboard. */
export function StatCard({ label, value, icon, hint }: StatCardProps) {
  const { colors, font, radius, spacing } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}${hint ? `. ${hint}` : ''}`}
      style={{
        flexGrow: 1,
        flexBasis: '45%',
        padding: spacing(3),
        borderRadius: radius.md,
        borderWidth: 2,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        gap: spacing(1),
      }}
    >
      <Text style={{ fontFamily: font.heading, fontSize: font.size.xl, color: colors.text }}>
        {icon ? `${icon} ` : ''}
        {value}
      </Text>
      <Text style={{ fontFamily: font.body, fontSize: font.size.md, color: colors.text }}>
        {label}
      </Text>
      {hint ? (
        <Text style={{ fontFamily: font.body, fontSize: font.size.sm, color: colors.textMuted }}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
