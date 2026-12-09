import { useEffect } from 'react';
import { useAuthStore } from './authStore';
import { useChildStore } from './childStore';
import { useSettingsStore } from './settingsStore';

/**
 * Wires the stores together once, from the root layout:
 * auth → children → active child's settings.
 */
export function useBootstrap(): void {
  const init = useAuthStore((s) => s.init);
  const userId = useAuthStore((s) => s.userId);
  const ready = useAuthStore((s) => s.ready);
  const activeChildId = useChildStore((s) => s.activeChildId);

  useEffect(() => init(), [init]);

  useEffect(() => {
    if (!ready) return;
    if (userId) void useChildStore.getState().load();
    else {
      useChildStore.getState().clear();
      useSettingsStore.getState().setSettings(null);
    }
  }, [ready, userId]);

  useEffect(() => {
    if (activeChildId) void useSettingsStore.getState().load(activeChildId);
  }, [activeChildId]);
}
