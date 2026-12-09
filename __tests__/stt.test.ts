import {
  SttUnavailableError,
  averageVolume,
  chooseRecognizer,
  isQuietError,
  pickTranscripts,
} from '../src/services/speech/sttHelpers';

describe('stt helpers', () => {
  it('prefers on-device, and only uses online when allowed', () => {
    expect(chooseRecognizer({ onDevice: true, online: true }, false)).toBe('on-device');
    expect(chooseRecognizer({ onDevice: false, online: true }, false)).toBe('none');
    expect(chooseRecognizer({ onDevice: false, online: true }, true)).toBe('online');
    expect(chooseRecognizer({ onDevice: false, online: false }, true)).toBe('none');
  });
  it('keeps only non-empty transcripts', () => {
    expect(pickTranscripts([{ transcript: ' sun ' }, { transcript: '  ' }])).toEqual(['sun']);
  });
  it('averages volume readings and ignores bad values', () => {
    expect(averageVolume([])).toBe(0);
    expect(averageVolume([1, 3, NaN])).toBe(2);
  });
  it('treats silence-like errors as quiet', () => {
    expect(isQuietError('no-speech')).toBe(true);
    expect(isQuietError('network')).toBe(false);
  });
  it('has a named unavailable error', () => {
    expect(new SttUnavailableError().name).toBe('SttUnavailableError');
  });
});
