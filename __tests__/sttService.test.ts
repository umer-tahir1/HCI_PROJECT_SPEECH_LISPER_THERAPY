import { stt } from '../src/services/speech/stt';

// A pretend native recogniser. As in the real one, abort() ends without a final result.
const mockListeners: Record<string, ((e: unknown) => void)[]> = {};
const mockFire = (name: string, e: unknown = {}) =>
  [...(mockListeners[name] ?? [])].forEach((cb) => cb(e));
const mockNative = {
  supportsOnDeviceRecognition: () => true,
  isRecognitionAvailable: () => true,
  getSupportedLocales: async () => ({ installedLocales: ['en-US'] }),
  addListener: (name: string, cb: (e: unknown) => void) => {
    (mockListeners[name] ??= []).push(cb);
    return {
      remove: () => {
        mockListeners[name] = mockListeners[name].filter((x) => x !== cb);
      },
    };
  },
  start: jest.fn(),
  stop: jest.fn(),
  abort: jest.fn(),
};

jest.mock('expo-speech-recognition', () => ({
  get ExpoSpeechRecognitionModule() {
    return mockNative;
  },
}));
jest.mock('../src/services/runtime', () => ({ hasSpeechRecognition: () => true }));
jest.mock('../src/store/settingsStore', () => ({
  useSettingsStore: { getState: () => ({ settings: null }) },
}));

const heard = (word: string) =>
  mockFire('result', { isFinal: true, results: [{ transcript: word }] });
const settle = () => jest.advanceTimersByTimeAsync(0);

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockNative.stop.mockImplementation(() => {});
  mockNative.abort.mockImplementation(() => {
    mockFire('error', { error: 'aborted', message: '' });
    mockFire('end');
  });
});
afterEach(() => jest.useRealTimers());

describe('stt.listen', () => {
  it('keeps the word when the mic is tapped to stop', async () => {
    mockNative.stop.mockImplementation(() => {
      heard('sun');
      mockFire('end');
    });
    const run = stt.listen({ targetWord: 'sun' });
    await settle();
    stt.stop();
    expect((await run).transcripts).toEqual(['sun']);
  });

  it('does not open the mic when stopped before it started', async () => {
    const run = stt.listen({ targetWord: 'sun' });
    stt.stop();
    await settle();
    expect(mockNative.start).not.toHaveBeenCalled();
    expect((await run).transcripts).toEqual([]);
  });

  it('always finishes, even if the recogniser never reports its end', async () => {
    mockNative.abort.mockImplementation(() => {});
    let done = false;
    void stt.listen({ targetWord: 'sun', timeoutMs: 6000 }).then(() => (done = true));
    await settle();
    await jest.advanceTimersByTimeAsync(10000);
    expect(done).toBe(true);
    expect(mockNative.abort).toHaveBeenCalled();
  });

  it('can listen again after an early stop', async () => {
    const first = stt.listen({ targetWord: 'sun' });
    await settle();
    stt.stop();
    await jest.advanceTimersByTimeAsync(4000);
    await first;
    const second = stt.listen({ targetWord: 'sock' });
    await settle();
    await jest.advanceTimersByTimeAsync(2000);
    heard('sock');
    mockFire('end');
    expect((await second).transcripts).toEqual(['sock']);
  });
});

describe('stt.calibrate', () => {
  it('does not open the mic when the grown-up leaves at once', async () => {
    const run = stt.calibrate(3000);
    stt.stop();
    await settle();
    expect(mockNative.start).not.toHaveBeenCalled();
    expect(await run).toEqual({ baselineVolume: 0 });
  });
});
