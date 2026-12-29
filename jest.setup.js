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

// Reanimated needs its native side; in Jest the animated parts are plain, still components.
jest.mock('react-native-reanimated', () => {
  const { Image, Text, View } = require('react-native');
  const { useRef } = require('react');
  const effect = new Proxy({}, { get: () => () => effect }); // FadeIn.delay(1).duration(2)
  const same = (v) => v;
  return {
    __esModule: true,
    default: { Image, Text, View, createAnimatedComponent: same },
    useSharedValue: (value) =>
      useRef({
        value,
        get() {
          return this.value;
        },
        set(v) {
          this.value = v;
        },
      }).current,
    useAnimatedStyle: (style) => style(),
    withSpring: same,
    withTiming: same,
    withRepeat: same,
    withDelay: (_, v) => v,
    withSequence: same,
    cancelAnimation: () => {},
    Easing: { inOut: same, in: same, out: same, ease: same, sin: same, quad: same, linear: same },
    FadeIn: effect,
    FadeOut: effect,
    FadeInDown: effect,
    ZoomIn: effect,
  };
});
