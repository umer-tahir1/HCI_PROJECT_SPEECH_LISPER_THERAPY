import { createMMKV } from 'react-native-mmkv';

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

export function createMmkvKV(id = 'soundsprout'): KV {
  const mmkv = createMMKV({ id });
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
