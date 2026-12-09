import { useAuthStore } from '../src/store/authStore';
import { useChildStore } from '../src/store/childStore';
import { useSessionStore } from '../src/store/sessionStore';
import { useSettingsStore } from '../src/store/settingsStore';

// Babel hoists jest.mock above the imports.
jest.mock('../src/services', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { createMockServices } = require('../src/services/mocks');
  return { services: createMockServices() };
});

describe('stores', () => {
  it('auth: becomes ready with the mock parent signed in', async () => {
    const stop = useAuthStore.getState().init();
    await new Promise((r) => setTimeout(r, 0));
    expect(useAuthStore.getState().ready).toBe(true);
    expect(useAuthStore.getState().userId).toBeTruthy();
    stop();
  });
  it('children: loads all four and picks the first as active', async () => {
    await useChildStore.getState().load();
    const s = useChildStore.getState();
    expect(s.loaded).toBe(true);
    expect(s.children).toHaveLength(4);
    expect(s.activeChild?.id).toBe(s.children[0].id);
  });
  it('children: switching the active child updates activeChild', () => {
    const second = useChildStore.getState().children[1];
    useChildStore.getState().setActiveChild(second.id);
    expect(useChildStore.getState().activeChild?.name).toBe(second.name);
  });
  it('settings: load then update shows the change at once and saves it', async () => {
    const child = useChildStore.getState().children[1];
    await useSettingsStore.getState().load(child.id);
    expect(useSettingsStore.getState().settings?.parentAssistMode).toBe(false);
    await useSettingsStore.getState().update({ parentAssistMode: true });
    expect(useSettingsStore.getState().settings?.parentAssistMode).toBe(true);
    await useSettingsStore.getState().load(child.id);
    expect(useSettingsStore.getState().settings?.parentAssistMode).toBe(true);
  });
  it('session: keeps the last summary for the Reward screen', () => {
    useSessionStore.getState().setLastSummary({
      sessionId: 's',
      childId: 'c',
      wordsPracticed: 5,
      correct: 4,
      close: 1,
      starsEarned: 3,
      newlyMastered: [],
      calmTriggers: 0,
      durationSec: 100,
    });
    expect(useSessionStore.getState().lastSummary?.starsEarned).toBe(3);
  });
});
