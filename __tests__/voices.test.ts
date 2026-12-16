import { pickVoice } from '../src/services/speech/voices';

const v = (identifier: string) => ({ identifier, language: identifier.slice(0, 5) });

describe('pickVoice (the Voice setting)', () => {
  const google = [
    v('en-us-x-sfg-network'),
    v('en-us-x-sfg-local'),
    v('en-us-x-iom-local'),
    v('en-gb-x-gbb-local'),
  ];

  it('picks a female and a male Google voice', () => {
    expect(pickVoice(google, 'female')).toEqual({ identifier: 'en-us-x-sfg-local' });
    expect(pickVoice(google, 'male')).toEqual({ identifier: 'en-us-x-iom-local' });
  });

  it('prefers voices stored on the phone (work offline)', () => {
    expect(pickVoice(google, 'female').identifier).toMatch(/-local$/);
  });

  it('falls back to British English, then to a network voice', () => {
    expect(pickVoice([v('en-gb-x-gbb-local')], 'male')).toEqual({
      identifier: 'en-gb-x-gbb-local',
    });
    expect(pickVoice([v('en-us-x-iol-network')], 'male')).toEqual({
      identifier: 'en-us-x-iol-network',
    });
  });

  it('uses a higher or lower pitch when the phone has no known voices', () => {
    expect(pickVoice([v('en-US-language')], 'female')).toEqual({ pitch: 1.1 });
    expect(pickVoice([], 'male')).toEqual({ pitch: 0.8 });
  });
});
