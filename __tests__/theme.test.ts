import { brightPalette, softPalette, type Palette } from '../src/theme/palettes';
import { motionFor, touchForAgeBand } from '../src/theme/tokens';

function lum(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each([
  ['bright', brightPalette],
  ['soft', softPalette],
])('%s palette', (_n, p: Palette) => {
  it('has no red-ish error token', () => {
    expect(Object.keys(p)).not.toEqual(expect.arrayContaining(['error', 'danger', 'red']));
  });
  it('text and muted text have contrast >= 4.5 on background and surface', () => {
    for (const bg of [p.background, p.surface]) {
      expect(contrast(p.text, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.textMuted, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('white text on primary / secondary / success is >= 4.5', () => {
    for (const c of [p.primary, p.secondary, p.success]) {
      expect(contrast('#FFFFFF', c)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('dark text on gentle / accent / calm is >= 4.5', () => {
    for (const c of [p.gentle, p.accent, p.calm]) {
      expect(contrast(p.text, c)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('tokens', () => {
  it('touch sizes by age band', () => {
    expect(touchForAgeBand('1-5')).toEqual({ min: 64, child: 88 });
    expect(touchForAgeBand('6-10')).toEqual({ min: 64, child: 64 });
  });
  it('motion follows animation level and OS reduce motion', () => {
    expect(motionFor('full', false)).toEqual({ enabled: true, reduced: false });
    expect(motionFor('reduced', false)).toEqual({ enabled: true, reduced: true });
    expect(motionFor('none', false)).toEqual({ enabled: false, reduced: false });
    expect(motionFor('full', true)).toEqual({ enabled: false, reduced: true });
  });
});
