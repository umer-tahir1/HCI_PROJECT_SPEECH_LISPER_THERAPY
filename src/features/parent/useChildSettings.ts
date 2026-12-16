import { useCallback, useEffect, useState } from 'react';
import { services } from '../../services';
import { useChildStore } from '../../store/childStore';
import { useSettingsStore } from '../../store/settingsStore';
import type { ChildSettings } from '../../types';

/**
 * Read and change one child's settings. Changes are saved at once; for the child who is
 * playing, the settings store is updated too, so the very next session uses them.
 */
export function useChildSettings(childId: string | undefined) {
  const activeId = useChildStore((s) => s.activeChildId);
  const activeSettings = useSettingsStore((s) => s.settings);
  const [other, setOther] = useState<ChildSettings | null>(null);
  const isActive = !!childId && childId === activeId;

  useEffect(() => {
    if (!childId || isActive) return;
    let alive = true;
    services.settings.get(childId).then((s) => alive && setOther(s));
    return () => {
      alive = false;
    };
  }, [childId, isActive]);

  const update = useCallback(
    async (patch: Partial<ChildSettings>) => {
      if (!childId) return;
      if (isActive) return useSettingsStore.getState().update(patch);
      setOther((cur) => (cur ? { ...cur, ...patch } : cur));
      setOther(await services.settings.update(childId, patch));
    },
    [childId, isActive],
  );

  return { settings: isActive ? activeSettings : other, update };
}
