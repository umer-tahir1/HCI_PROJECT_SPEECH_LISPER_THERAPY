import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { services } from '../../services';
import type { LevelProgress, WordProgress } from '../../types';

export interface ChildProgress {
  words: WordProgress[];
  levels: LevelProgress[];
  loaded: boolean;
}

/** A child's word and level progress, read again every time the screen comes into view. */
export function useChildProgress(childId: string | undefined): ChildProgress {
  const [state, setState] = useState<ChildProgress>({ words: [], levels: [], loaded: false });
  useFocusEffect(
    useCallback(() => {
      if (!childId) return;
      let alive = true;
      Promise.all([
        services.progress.getWordProgress(childId),
        services.progress.getLevelProgress(childId),
      ])
        .then(([words, levels]) => alive && setState({ words, levels, loaded: true }))
        .catch(() => alive && setState((s) => ({ ...s, loaded: true })));
      return () => {
        alive = false;
      };
    }, [childId]),
  );
  return state;
}
