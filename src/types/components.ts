import type React from 'react';
import type {
  LevelDef,
  LevelProgress,
  ScheduleStep,
  TargetSound,
  WordCard,
} from './models';

// ABBAS builds, others use
export interface BigButtonProps {
  label?: string;
  icon?: React.ReactNode;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'soft';
  size?: 'md' | 'lg' | 'xl';
  disabled?: boolean;
  accessibilityLabel: string;
}
export interface ChoiceTileProps {
  label: string;
  image?: number;
  emoji?: string;
  selected: boolean;
  onPress: () => void;
}
export interface PictureCardProps {
  card: WordCard;
  state: 'idle' | 'listening' | 'success' | 'close' | 'retry';
  size?: 'sm' | 'md' | 'lg';
  showWord?: boolean;
  highlightSyllable?: number;
  onPress?: () => void;
}
export interface MicButtonProps {
  listening: boolean;
  volume: number;
  disabled?: boolean;
  onPress: () => void;
}
export interface ProgressDotsProps {
  total: number;
  current: number;
}
export interface AnimatedBackgroundProps {
  variant?: 'default' | 'calm' | 'celebrate';
}
export interface MascotProps {
  mood: 'idle' | 'happy' | 'cheer' | 'thinking' | 'calm' | 'sleepy';
  size?: number;
}
export interface MouthGuideProps {
  sound: TargetSound;
  playing: boolean;
  size?: number;
}
export interface ParentalGateProps {
  onPass: () => void;
  onCancel: () => void;
}
export interface CelebrationProps {
  visible: boolean;
  intensity: 'small' | 'big';
  onDone?: () => void;
}
export interface ScreenContainerProps {
  children: React.ReactNode;
  background?: AnimatedBackgroundProps['variant'];
  scroll?: boolean;
}

// HARIS builds, others use
export interface VisualScheduleProps {
  steps: ScheduleStep[];
  current: number;
}
export interface StarBurstProps {
  stars: 0 | 1 | 2 | 3;
}
export interface SproutGrowthProps {
  stage: 0 | 1 | 2 | 3 | 4 | 5;
  animateTo?: number;
}
export interface LevelNodeProps {
  level: LevelDef;
  progress?: LevelProgress;
  onPress: () => void;
}
export interface StickerTileProps {
  card: WordCard;
  unlocked: boolean;
}
export interface BreathingBubbleProps {
  cycleMs?: number;
}
