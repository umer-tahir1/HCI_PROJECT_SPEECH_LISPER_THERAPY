import { render, screen } from '@testing-library/react-native';
import { createElement } from 'react';
import * as RN from 'react-native';
import { StyleSheet } from 'react-native';
import { SproutGrowth } from '../src/components/child/SproutGrowth';
import { StarBurst } from '../src/components/child/StarBurst';
import { isShortScreen } from '../src/components/child/useShortScreen';

jest.mock('../src/store/settingsStore', () => ({
  useSettingsStore: (pick: (s: unknown) => unknown) => pick({ settings: null }),
}));
jest.mock('../src/store/childStore', () => ({
  useChildStore: (pick: (s: unknown) => unknown) => pick({ activeChild: null }),
}));

const setWindow = (height: number, fontScale = 1) =>
  jest
    .spyOn(RN, 'useWindowDimensions')
    .mockReturnValue({ width: 360, height, scale: 2, fontScale });

/** Height of the tallest picture inside the element with this label. */
function tallest(label: RegExp): number {
  const heights: number[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    const n = node as { props?: { style?: object }; children?: unknown[] };
    const h = StyleSheet.flatten(n.props?.style as never) as { height?: number } | undefined;
    if (typeof h?.height === 'number') heights.push(h.height);
    n.children?.forEach(walk);
  };
  walk(screen.getByLabelText(label));
  return Math.max(...heights);
}

afterEach(() => jest.restoreAllMocks());

describe('short screens', () => {
  it('counts small phones, and bigger ones with large text, as short', () => {
    expect(isShortScreen(640, 1)).toBe(true);
    expect(isShortScreen(740, 1)).toBe(true);
    expect(isShortScreen(800, 1)).toBe(false);
    expect(isShortScreen(915, 1)).toBe(false);
    expect(isShortScreen(800, 1.3)).toBe(true);
  });

  it('Sprout and the stars get smaller, so Reward and Me fit', async () => {
    setWindow(640);
    await render(createElement(SproutGrowth, { stage: 1 }));
    expect(tallest(/^Your sprout/)).toBeLessThanOrEqual(80);
    await render(createElement(StarBurst, { stars: 2 }));
    expect(tallest(/of 3 stars$/)).toBeLessThanOrEqual(68);
  });

  it('keeps the full size on a normal phone', async () => {
    setWindow(915);
    await render(createElement(SproutGrowth, { stage: 1 }));
    expect(tallest(/^Your sprout/)).toBe(146);
  });
});
