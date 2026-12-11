import {
  SttUnavailableError,
  averageVolume,
  chooseOnDeviceLocale,
  chooseRecognizer,
  isModelMissingError,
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

  it('uses any installed English model when en-US is not downloaded', () => {
    expect(chooseOnDeviceLocale(['en-GB'])).toBe('en-GB');
    expect(chooseOnDeviceLocale(['fr-FR', 'en-US', 'en-GB'])).toBe('en-US');
    expect(chooseOnDeviceLocale(['en_IN'])).toBe('en_IN');
    expect(chooseOnDeviceLocale(['fr-FR'])).toBe('en-US'); // none installed: ask for en-US
    expect(chooseOnDeviceLocale([])).toBe('en-US');
  });

  it('spots the "offline model not downloaded yet" error', () => {
    expect(
      isModelMissingError(
        'language-not-supported: Requested language is supported, but not yet downloaded.',
      ),
    ).toBe(true);
    expect(isModelMissingError('network: no connection')).toBe(false);
  });
  it('has a named unavailable error', () => {
    expect(new SttUnavailableError().name).toBe('SttUnavailableError');
  });
});
