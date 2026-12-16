import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { services } from '../../services';
import type { ChildStats } from '../../types';

/** Dashboard numbers for one child, read again whenever the screen comes into view. */
export function useChildStats(childId: string | undefined): ChildStats | null {
  const [stats, setStats] = useState<ChildStats | null>(null);
  useFocusEffect(
    useCallback(() => {
      if (!childId) return;
      let alive = true;
      services.progress
        .getStats(childId)
        .then((s) => alive && setStats(s))
        .catch(() => undefined);
      return () => {
        alive = false;
      };
    }, [childId]),
  );
  return stats;
}
