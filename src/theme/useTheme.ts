import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useChildStore } from '../store/childStore';
import { useSettingsStore } from '../store/settingsStore';
import { palettes } from './palettes';
import { fontFamilies, fontSizes } from './typography';
import { motionFor, radius, spacing, touchForAgeBand } from './tokens';

function useOsReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setReduce(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

export function useTheme() {
  const settings = useSettingsStore((s) => s.settings);
  const ageBand = useChildStore((s) => s.activeChild?.ageBand ?? '1-5');
  const osReduce = useOsReduceMotion();
  const intensity = settings?.visualIntensity ?? 'bright';
  const animationLevel = settings?.animationLevel ?? 'full';

  return useMemo(
    () => ({
      colors: palettes[intensity],
      spacing,
      radius,
      font: { heading: fontFamilies.heading, body: fontFamilies.body, size: fontSizes },
      touch: touchForAgeBand(ageBand),
      motion: motionFor(animationLevel, osReduce),
    }),
    [intensity, ageBand, animationLevel, osReduce],
  );
}

export type Theme = ReturnType<typeof useTheme>;
