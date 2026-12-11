import { View } from 'react-native';
import type { LevelDef, LevelProgress } from '../../types';
import { LevelNode } from './LevelNode';

export interface LevelMapProps {
  levels: LevelDef[];
  progress: LevelProgress[];
  onSelect: (level: number) => void;
}

// Placeholder body: Phase 2 fills this in.
export function LevelMap({ levels, progress, onSelect }: LevelMapProps) {
  return (
    <View>
      {levels.map((l) => (
        <LevelNode
          key={l.level}
          level={l}
          progress={progress.find((p) => p.level === l.level)}
          onPress={() => onSelect(l.level)}
        />
      ))}
    </View>
  );
}
