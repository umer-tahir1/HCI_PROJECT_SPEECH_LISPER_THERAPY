import { Platform } from 'react-native';
import type { createMMKV as CreateMMKV } from 'react-native-mmkv';
import { hasMmkv } from '../runtime';

/** Tiny key-value store. MMKV on the phone, a Map in tests and mocks. */
export interface KV {
  getJSON<T>(key: string, fallback: T): T;
  setJSON(key: string, value: unknown): void;
  remove(key: string): void;
  keys(): string[];
}

export function createMemoryKV(): KV {
  const map = new Map<string, string>();
  return {
    getJSON<T>(key: string, fallback: T): T {
      const raw = map.get(key);
      if (raw === undefined) return fallback;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return fallback;
      }
    },
    setJSON(key, value) {
      map.set(key, JSON.stringify(value));
    },
    remove(key) {
      map.delete(key);
    },
    keys: () => [...map.keys()],
  };
}

/** MMKV on a dev build or APK. In Expo Go (no MMKV native module) it falls back to memory. */
export function createMmkvKV(id = 'soundsprout'): KV {
  // Loaded here, not at import, so a missing native module cannot crash the app at startup.
  if (Platform.OS !== 'web' && !hasMmkv()) {
    console.warn(
      `MMKV is not in this app (Expo Go). "${id}" is kept in memory only (resets on reload).`,
    );
    return createMemoryKV();
  }
  let mmkv: ReturnType<typeof CreateMMKV>;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createMMKV } = require('react-native-mmkv') as { createMMKV: typeof CreateMMKV };
    mmkv = createMMKV({ id });
  } catch {
    console.warn(`MMKV is not available (Expo Go?). "${id}" is kept in memory only.`);
    return createMemoryKV();
  }
  return {
    getJSON<T>(key: string, fallback: T): T {
      const raw = mmkv.getString(key);
      if (raw === undefined) return fallback;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return fallback;
      }
    },
    setJSON(key, value) {
      mmkv.set(key, JSON.stringify(value));
    },
    remove(key) {
      mmkv.remove(key);
    },
    keys: () => mmkv.getAllKeys(),
  };
}
