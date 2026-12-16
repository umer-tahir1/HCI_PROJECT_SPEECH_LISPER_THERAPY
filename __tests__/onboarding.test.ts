import { TRACKS } from '../src/config/tracks';
import { useOnboardingStore } from '../src/features/onboarding/onboardingStore';
import { buildChild, nextStep, STEPS, stepsFor } from '../src/features/onboarding/steps';
import { ONBOARDING } from '../src/features/onboarding/strings';

const store = () => useOnboardingStore.getState();

describe('onboarding steps', () => {
  it('a new parent sees every step, ending with ready', () => {
    expect(stepsFor('new')).toEqual([...STEPS]);
    expect(nextStep('new', 'privacy')).toBe('child-name');
    expect(nextStep('new', 'ready')).toBeNull();
  });

  it('adding a child skips privacy and the gate intro', () => {
    const steps = stepsFor('add');
    expect(steps[0]).toBe('child-name');
    expect(steps).not.toContain('privacy');
    expect(steps).not.toContain('gate-intro');
    expect(nextStep('add', 'calibration')).toBe('ready');
  });

  it('screens offer at most 4-5 tiles (Hick)', () => {
    expect(ONBOARDING.track.options.length).toBeLessThanOrEqual(4);
    expect(ONBOARDING.age.options.length).toBeLessThanOrEqual(4);
  });
});

describe('onboarding store', () => {
  beforeEach(() => store().start('new'));

  it('picking a track fills in that track’s sensory defaults', () => {
    store().setTrack('autism');
    expect(store().draft.sensory).toMatchObject({
      visualIntensity: TRACKS.autism.defaultVisualIntensity,
      animationLevel: TRACKS.autism.defaultAnimationLevel,
      musicOn: false,
    });
    store().setTrack('lisp');
    expect(store().draft.sensory?.visualIntensity).toBe('bright');
  });

  it('keeps the parent’s sensory changes when the same track is tapped again', () => {
    store().setTrack('autism');
    store().setSensory({ soundOn: false });
    store().setTrack('autism');
    expect(store().draft.sensory?.soundOn).toBe(false);
  });

  it('toggles interests on and off', () => {
    store().toggleInterest('animals');
    store().toggleInterest('toys');
    store().toggleInterest('animals');
    expect(store().draft.interests).toEqual(['toys']);
  });

  it('builds the child and settings for services.children.create', () => {
    store().setName('  Ali ');
    store().setAvatar('bunny');
    store().setAgeBand('1-5');
    store().setTrack('autism');
    store().setSensory({ musicOn: true });
    store().toggleInterest('vehicles');
    store().setCalibration(1.2, false);
    const { child, settings } = buildChild(store().draft);
    expect(child).toEqual({
      name: 'Ali',
      avatar: 'bunny',
      ageBand: '1-5',
      track: 'autism',
      interests: ['vehicles'],
    });
    expect(settings).toMatchObject({
      musicOn: true,
      visualIntensity: 'soft',
      ttsRate: TRACKS.autism.defaultTtsRate,
      baselineVolume: 1.2,
      parentAssistMode: false,
      allowOnlineSpeech: false,
    });
  });

  it('no microphone: a grown-up taps the answers', () => {
    store().setTrack('lisp');
    store().setCalibration(0, true);
    expect(buildChild(store().draft).settings.parentAssistMode).toBe(true);
  });

  it('onboarding words stay kind', () => {
    const text = JSON.stringify(ONBOARDING, (_k, v) => (typeof v === 'function' ? v('Ali') : v));
    expect(text).not.toMatch(/error|invalid|wrong|fail/i);
  });
});
