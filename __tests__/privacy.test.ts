import appConfig from '../app.json';
import { ONBOARDING } from '../src/features/onboarding/strings';
import * as parentStrings from '../src/features/parent/strings';

// The privacy text must match what the app does: see childToRow / settingsToRow (what is
// saved) and chooseRecognizer (when the voice can leave the phone).
const onboarding = [ONBOARDING.privacy.say, ...ONBOARDING.privacy.points.map((p) => p.text)].join(
  ' ',
);
const account = (parentStrings as Record<string, unknown>).PRIVACY_NOTE as string | undefined;

describe.each([
  ['onboarding', onboarding],
  ['account screen', account ?? ''],
])('privacy text: %s', (_name, text) => {
  it('names the child details that are saved', () => {
    for (const detail of [/name/i, /age/i, /practice type/i, /interests/i, /settings/i, /scores/i])
      expect(text).toMatch(detail);
  });
  it('says that online speech recognition sends the voice', () => {
    expect(text).toMatch(/unless you turn on online speech recognition/i);
    expect(text).not.toMatch(/never leaves|or sent/i);
  });
});

it('the microphone prompt does not promise that audio always stays on the phone', () => {
  expect(JSON.stringify(appConfig)).not.toMatch(/audio stays on the phone/i);
});
