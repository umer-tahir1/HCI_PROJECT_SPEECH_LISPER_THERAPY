import { playSound, tapFeel } from '../src/components/ui/feedback';
import { defaultSettingsForTrack } from '../src/services/defaultSettings';
import { useSettingsStore } from '../src/store/settingsStore';

// The settings store only needs services for loading; these tests set settings directly.
jest.mock('../src/services', () => ({ services: {} }));
const mockPlay = jest.fn();
jest.mock('expo-audio', () => ({
  createAudioPlayer: () => ({
    play: mockPlay,
    seekTo: jest.fn(() => Promise.resolve()),
    volume: 1,
  }),
}));
const mockImpact = jest.fn((..._args: unknown[]) => Promise.resolve());
jest.mock('expo-haptics', () => ({
  impactAsync: (...args: unknown[]) => mockImpact(...args),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
  NotificationFeedbackType: { Success: 'success' },
}));

const withSettings = (patch: object) =>
  useSettingsStore
    .getState()
    .setSettings({ childId: 'c1', ...defaultSettingsForTrack('lisp'), ...patch });

describe('sound and touch feedback', () => {
  beforeEach(() => jest.clearAllMocks());

  it('plays a sound when sounds are on', () => {
    withSettings({ soundOn: true });
    playSound('success');
    expect(mockPlay).toHaveBeenCalledTimes(1);
  });

  it('stays silent when the grown-up turned sounds off', () => {
    withSettings({ soundOn: false });
    playSound('success');
    expect(mockPlay).not.toHaveBeenCalled();
  });

  it('only buzzes the hand with full animations', () => {
    withSettings({ animationLevel: 'full' });
    tapFeel();
    expect(mockImpact).toHaveBeenCalledTimes(1);
    withSettings({ animationLevel: 'reduced' });
    tapFeel();
    withSettings({ animationLevel: 'none' });
    tapFeel();
    expect(mockImpact).toHaveBeenCalledTimes(1);
  });
});
