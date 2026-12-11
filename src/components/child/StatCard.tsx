import { Text, View } from 'react-native';

export interface StatCardProps {
  label: string;
  value: string;
}

// Placeholder body: Phase 2 fills this in.
export function StatCard({ label, value }: StatCardProps) {
  return (
    <View accessibilityLabel={`${label}: ${value}`}>
      <Text>{value}</Text>
      <Text>{label}</Text>
    </View>
  );
}
