import { render, screen } from '@testing-library/react-native';
import { createElement } from 'react';
import Welcome from '../app/(onboarding)/welcome';
import Home from '../app/(child)/home';
import { CalmScreen } from '../src/features/calm/CalmScreen';

const mockChild = {
  id: 'c1',
  parentId: 'p1',
  name: 'Mia',
  avatar: 'panda',
  ageBand: '6-10',
  track: 'lisp',
  interests: [],
  createdAt: '',
};
jest.mock('react-native-fast-confetti', () => ({ Confetti: () => null }));
jest.mock('expo-audio', () => ({}));
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }),
  useFocusEffect: jest.fn(),
}));
jest.mock('../src/services', () => ({
  services: { tts: { speak: jest.fn(), stop: jest.fn() } },
}));
jest.mock('../src/store/settingsStore', () => ({
  useSettingsStore: (pick: (s: unknown) => unknown) => pick({ settings: null }),
}));
jest.mock('../src/store/childStore', () => ({
  useChildStore: (pick: (s: unknown) => unknown) => pick({ activeChild: mockChild, children: [] }),
}));
jest.mock('../src/components/ui/feedback', () => ({ tapFeel: jest.fn(), playSound: jest.fn() }));
jest.mock('../src/features/rewards', () => ({
  ...jest.requireActual('../src/features/rewards'),
  useChildProgress: () => ({ loaded: true, words: [], levels: [] }),
}));

/** True when the element sits inside a scrolling area. */
function scrolls(node: { parent: unknown } | null): boolean {
  for (let n = node as { type?: unknown; parent: unknown } | null; n; n = n.parent as never) {
    if (/ScrollView/.test(String(n.type))) return true;
  }
  return false;
}

// With large text the content grows. It must scroll above the main button, not slide under it.
describe('large text', () => {
  it.each([
    ['Welcome', Welcome, 'Stars and stickers', 'Let us start'],
    ['Home', Home, /^Plan:/, 'Play'],
    ['Calm', CalmScreen, "Let's rest for a moment", 'I am ready'],
  ])(
    '%s scrolls its content and keeps the button in place',
    async (_n, Screen, content, button) => {
      await render(createElement(Screen as () => React.ReactNode));
      const inside =
        typeof content === 'string' && content.startsWith('Let')
          ? screen.getByText(content)
          : screen.getByLabelText(content);
      expect(scrolls(inside)).toBe(true);
      expect(scrolls(screen.getByLabelText(button))).toBe(false);
    },
  );
});
