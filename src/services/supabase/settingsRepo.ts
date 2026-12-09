import type { Child, ChildSettings, SettingsRepo } from '../../types';
import { defaultSettingsForTrack } from '../defaultSettings';
import { K } from '../local/keys';
import type { RepoDeps } from '../local/types';
import { settingsToRow } from './mappers';

export function createSettingsRepo(deps: RepoDeps): SettingsRepo {
  const { kv, sink } = deps;

  async function load(childId: string): Promise<ChildSettings> {
    const saved = kv.getJSON<ChildSettings | null>(K.settings(childId), null);
    if (saved) return saved;
    // Not saved yet (for example a fresh install): fall back to the child's track defaults.
    const userId = await deps.getUserId();
    const child = userId
      ? kv.getJSON<Child[]>(K.children(userId), []).find((c) => c.id === childId)
      : undefined;
    return { ...defaultSettingsForTrack(child?.track ?? 'general'), childId };
  }

  return {
    get: load,

    async update(childId, patch) {
      const next: ChildSettings = { ...(await load(childId)), ...patch, childId };
      kv.setJSON(K.settings(childId), next);
      sink.enqueue({
        table: 'child_settings',
        kind: 'upsert',
        rows: [settingsToRow(next)],
        onConflict: 'child_id',
      });
      return next;
    },
  };
}
