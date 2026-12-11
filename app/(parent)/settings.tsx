import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton, ScreenContainer } from '../../src/components/ui';
import { TRACKS } from '../../src/config/tracks';
import {
  BodyText,
  ConfirmCard,
  ParentHeader,
  Section,
  SettingChoice,
  SettingSwitch,
  TRACK_LABELS,
  useChildSettings,
} from '../../src/features/parent';
import { services } from '../../src/services';
import { useChildStore } from '../../src/store/childStore';
import { useTheme } from '../../src/theme';
import type { ChildSettings, Track } from '../../src/types';

const TRACK_OPTIONS: { value: Track; label: string }[] = [
  { value: 'lisp', label: 'Lisp' },
  { value: 'autism', label: 'Autism' },
  { value: 'both', label: 'Both' },
  { value: 'general', label: 'Not sure' },
];

/** Every setting for one child (the playing child unless `childId` is given). */
export default function Settings() {
  const { colors, spacing } = useTheme();
  const params = useLocalSearchParams<{ childId?: string }>();
  const activeId = useChildStore((s) => s.activeChildId);
  const childId = params.childId ?? activeId ?? undefined;
  const child = useChildStore((s) => s.children.find((c) => c.id === childId));
  const { settings, update } = useChildSettings(childId);
  const [pendingTrack, setPendingTrack] = useState<Track | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!child || !settings) {
    return (
      <ScreenContainer>
        <ParentHeader title="Settings" />
      </ScreenContainer>
    );
  }

  const set =
    <K extends keyof ChildSettings>(key: K) =>
    (value: ChildSettings[K]) => {
      setNotice(null);
      void update({ [key]: value } as Partial<ChildSettings>);
    };

  const changeTrack = async (track: Track) => {
    setPendingTrack(null);
    await services.children.update(child.id, { track });
    // The new track's comfort settings (calm visuals, slower voice ...) come with it.
    const t = TRACKS[track];
    await update({
      visualIntensity: t.defaultVisualIntensity,
      animationLevel: t.defaultAnimationLevel,
      ttsRate: t.defaultTtsRate,
    });
    await useChildStore.getState().load();
    setNotice(`${child.name} now practises: ${TRACK_LABELS[track]}.`);
  };

  const reset = async () => {
    setConfirmReset(false);
    await services.progress.resetChild(child.id);
    setNotice(`${child.name}'s practice history was cleared.`);
  };

  return (
    <ScreenContainer scroll>
      <View style={{ gap: spacing(4), paddingBottom: spacing(6) }}>
        <ParentHeader title={`Settings · ${child.name}`} />
        {notice ? (
          <View
            accessibilityLiveRegion="polite"
            style={{ padding: spacing(3), borderRadius: 16, backgroundColor: colors.calm }}
          >
            <BodyText>{notice}</BodyText>
          </View>
        ) : null}

        <Section title="Sound and voice">
          <SettingSwitch label="Sounds" value={settings.soundOn} onChange={set('soundOn')} />
          <SettingSwitch label="Music" value={settings.musicOn} onChange={set('musicOn')} />
          <SettingChoice
            label="Voice speed"
            value={settings.ttsRate}
            options={[
              { value: 0.5, label: 'Slow' },
              { value: 0.7, label: 'Calm' },
              { value: 0.85, label: 'Normal' },
              { value: 1, label: 'Quick' },
            ]}
            onChange={set('ttsRate')}
          />
          <SettingChoice
            label="Voice"
            value={settings.voice}
            options={[
              { value: 'female', label: 'Female' },
              { value: 'male', label: 'Male' },
            ]}
            onChange={set('voice')}
          />
        </Section>

        <Section title="Look and movement">
          <SettingChoice
            label="Colours"
            hint="Soft is calmer, with pastel colours."
            value={settings.visualIntensity}
            options={[
              { value: 'bright', label: 'Bright' },
              { value: 'soft', label: 'Soft' },
            ]}
            onChange={set('visualIntensity')}
          />
          <SettingChoice
            label="Animations"
            value={settings.animationLevel}
            options={[
              { value: 'full', label: 'Full' },
              { value: 'reduced', label: 'Gentle' },
              { value: 'none', label: 'Off' },
            ]}
            onChange={set('animationLevel')}
          />
        </Section>

        <Section title="Practice">
          <SettingSwitch
            label="Adapt to my child"
            hint="Slows down and gives more help after misses."
            value={settings.adaptiveEnabled}
            onChange={set('adaptiveEnabled')}
          />
          <SettingSwitch
            label="Calm-Down Mode"
            hint="Pauses for a breathing break when your child seems upset."
            value={settings.calmModeEnabled}
            onChange={set('calmModeEnabled')}
          />
          <SettingSwitch
            label="Grown-up decides"
            hint="You tap how each word went, instead of the microphone."
            value={settings.parentAssistMode}
            onChange={set('parentAssistMode')}
          />
          <SettingSwitch
            label="Allow online speech recognition"
            hint="Only if the phone cannot recognise speech offline. Off keeps the voice on the phone."
            value={settings.allowOnlineSpeech}
            onChange={set('allowOnlineSpeech')}
          />
        </Section>

        <Section title="Practice track">
          <SettingChoice
            label={`${child.name} practises`}
            hint={TRACK_LABELS[child.track]}
            value={child.track}
            options={TRACK_OPTIONS}
            onChange={(t) => (t !== child.track ? setPendingTrack(t) : undefined)}
          />
          {pendingTrack ? (
            <ConfirmCard
              message={`Change to "${TRACK_LABELS[pendingTrack]}"? The words and the pace change, and the colours, animations and voice speed go back to that track's settings. Progress is kept.`}
              confirmLabel="Yes, change track"
              onConfirm={() => void changeTrack(pendingTrack)}
              onCancel={() => setPendingTrack(null)}
            />
          ) : null}
        </Section>

        <Section title="Reset">
          {confirmReset ? (
            <ConfirmCard
              message={`Delete all of ${child.name}'s practice history, stars and stickers? This cannot be undone.`}
              confirmLabel="Yes, delete history"
              onConfirm={() => void reset()}
              onCancel={() => setConfirmReset(false)}
            />
          ) : (
            <BigButton
              label="Reset practice history"
              size="md"
              variant="soft"
              onPress={() => setConfirmReset(true)}
              accessibilityLabel={`Reset ${child.name}'s practice history`}
            />
          )}
        </Section>
      </View>
    </ScreenContainer>
  );
}
