import { Image, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { LevelDef, LevelProgress, Stage } from '../../types';
import { SPROUT_IMAGES } from './images';
import { LevelNode } from './LevelNode';

export interface LevelMapProps {
  levels: LevelDef[];
  progress: LevelProgress[];
  onSelect: (level: number) => void ;
}

const STAGES: { stage: Stage; label: string; image: number }[] = [
  { stage: 'seed', label: 'Seed', image: SPROUT_IMAGES[0] },
  { stage: 'sprout', label: 'Sprout', image: SPROUT_IMAGES[2] },
  { stage: 'bloom', label: 'Bloom', image: SPROUT_IMAGES[5] },
];

/** Left, middle, right, middle ... so the levels read like a winding garden path. */
const PATH: ('flex-start' | 'center' | 'flex-end')[] = [
  'center',
  'flex-end',
  'center',
  'flex-start',
];

/** The garden path of levels, grouped by stage (seed, sprout, bloom). */
export function LevelMap({ levels, progress, onSelect }: LevelMapProps) {
  const { colors, font, radius, spacing } = useTheme();
  let index = 0;
  return (
    <View style={{ gap: spacing(4) }}>
      {STAGES.map(({ stage, label, image }) => {
        const inStage = levels.filter((l) => l.stage === stage);
        if (!inStage.length) return null;
        return (
          <View key={stage} style={{ gap: spacing(3) }}>
            <View
              accessibilityRole="header"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'center',
                gap: spacing(2),
                paddingHorizontal: spacing(4),
                paddingVertical: spacing(1),
                borderRadius: radius.pill,
                backgroundColor: colors.surface,
                borderWidth: 2,
                borderColor: colors.border,
              }}
            >
              <Image source={image} style={{ width: 32, height: 32 }} resizeMode="contain" />
              <Text
                style={{ fontFamily: font.heading, fontSize: font.size.lg, color: colors.text }}
              >
                {label}
              </Text>
            </View>
            {inStage.map((l) => {
              const align = PATH[index++ % PATH.length];
              return (
                <View key={l.level} style={{ alignItems: align, paddingHorizontal: spacing(6) }}>
                  <LevelNode
                    level={l}
                    progress={progress.find((p) => p.level === l.level)}
                    onPress={() => onSelect(l.level)}
                  />
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}
