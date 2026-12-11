import { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { useTheme } from '../../theme';
import type { ChildStats } from '../../types';
import { chartMax, chartSections, minutes, minutesBars } from './format';

/**
 * Minutes practised on each of the last 7 days: one series, one colour, no legend.
 * Tap a bar to read its exact value; screen readers get every value as text.
 */
export function MinutesChart({ daily }: { daily: ChildStats['dailyMinutes'] }) {
  const { colors, font, spacing } = useTheme();
  const { width } = useWindowDimensions();
  const [picked, setPicked] = useState<number | null>(null);
  const bars = minutesBars(daily);
  const max = chartMax(bars.map((b) => b.value));
  const plotWidth = width - spacing(4) * 2 - spacing(4) * 2 - 40; // screen, card padding, y axis
  const barWidth = Math.max(16, Math.floor(plotWidth / bars.length) - 12);
  const axisText = { fontFamily: font.body, fontSize: 12, color: colors.textMuted };

  return (
    <View
      accessible
      accessibilityLabel={`Minutes practised, last 7 days: ${bars
        .map((b) => `${b.label} ${minutes(b.value)}`)
        .join(', ')}`}
      style={{ gap: spacing(2) }}
    >
      <Text
        style={{ fontFamily: font.body, fontSize: font.size.sm, color: colors.text, minHeight: 20 }}
      >
        {picked !== null && bars[picked]
          ? `${bars[picked].label}: ${minutes(bars[picked].value)} min`
          : 'Tap a bar to see the minutes'}
      </Text>
      <BarChart
        data={bars.map((b, i) => ({
          value: b.value,
          label: b.label,
          frontColor: colors.primary,
          onPress: () => setPicked(i),
        }))}
        height={150}
        width={plotWidth}
        maxValue={max}
        noOfSections={chartSections(max)}
        barWidth={barWidth}
        spacing={12}
        initialSpacing={8}
        endSpacing={4}
        barBorderTopLeftRadius={4}
        barBorderTopRightRadius={4}
        yAxisThickness={0}
        xAxisColor={colors.border}
        rulesColor={colors.border}
        rulesType="solid"
        yAxisTextStyle={axisText}
        formatYLabel={(label: string) => String(Math.round(Number(label)))}
        xAxisLabelTextStyle={axisText}
        disableScroll
        isAnimated={false}
      />
    </View>
  );
}
