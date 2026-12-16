import { View } from 'react-native';
import { StatCard } from '../../components/child';
import { useTheme } from '../../theme';
import { getWord } from '../../content';
import type { ChildStats, TargetSound, Track, WordProgress } from '../../types';
import { headline, minutes, practisedSounds, seconds } from './format';
import { MinutesChart } from './MinutesChart';
import { BodyText, Section } from './ParentUi';
import { SoundMeters } from './SoundMeters';

/** Everything the dashboard shows for one child. */
export function StatsPanel({
  stats,
  track,
  words,
}: {
  stats: ChildStats;
  track: Track;
  /** The child's word progress, to tell "not practised yet" apart from 0%. */
  words?: WordProgress[];
}) {
  const { spacing } = useTheme();
  // Lisp practice is about s / z / th; the other tracks just show overall clarity.
  const sounds = track === 'lisp' || track === 'both' ? (['s', 'z', 'th'] as const) : [];
  const soundsOf = (id: string): TargetSound[] => {
    try {
      return getWord(id).targetSounds;
    } catch {
      return [];
    }
  };
  const practised = words ? practisedSounds(words, soundsOf) : undefined;
  return (
    <View style={{ gap: spacing(4) }}>
      <BodyText>{headline(stats)}</BodyText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(3) }}>
        <StatCard icon="⭐" value={String(stats.wordsMastered)} label="Words mastered" />
        <StatCard icon="🌱" value={String(stats.currentLevel)} label="Current level" />
        <StatCard icon="⏱️" value={seconds(stats.avgResponseMs)} label="Average answer time" />
        <StatCard
          icon="🫧"
          value={String(stats.calmTriggers)}
          label="Calm breaks"
          hint="Times the app paused to rest"
        />
      </View>
      <Section title="Said clearly">
        <SoundMeters stats={stats} sounds={[...sounds]} practised={practised} />
      </Section>
      <Section title={`Minutes this week: ${minutes(stats.minutesThisWeek)}`}>
        <MinutesChart daily={stats.dailyMinutes} />
      </Section>
    </View>
  );
}
