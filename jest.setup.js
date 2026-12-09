// Global test setup. Native modules that need a stand-in in Jest are mocked here.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// MMKV is a native (Nitro) module; in Jest use a tiny in-memory stand-in.
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const map = new Map();
    return {
      set: (k, v) => void map.set(k, v),
      getString: (k) => map.get(k),
      remove: (k) => map.delete(k),
      getAllKeys: () => [...map.keys()],
    };
  },
}));
