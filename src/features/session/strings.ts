// Session copy. Everything is kind: no "wrong", no "fail". Spoken aloud (TTS) and, for
// ages 6–10, also shown as text. Lines are predictable (fixed rotation, no surprises).

const PRAISE = ['Great, you got it!', 'Wonderful!', 'Yes! Well done!'];

export const sessionStrings = {
  intro: (name: string) => `Hi ${name}! Let us practise some words.`,
  nextFriend: 'Next, we will see a new friend!',
  nowPractise: 'Now let us practise some more!',
  modelWord: (word: string) => `This is ${word}. Can you say ${word}?`,
  tryAgain: (word: string) => `Let us try again. Say ${word}.`,
  slowly: 'Let us say it slowly.',
  listening: 'I am listening…',
  speaking: 'Listen…',
  praise: (index: number) => PRAISE[index % PRAISE.length],
  niceTry: 'Nice try! Let us do it together.',
  breakTime: 'Great work! Let us take a little rest.',
  assistPrompt: 'Grown-up: how did it go?',
  assistFallback: 'A grown-up will help us listen.',
  holdToStop: 'Hold to stop',
  said: 'Said it',
  close: 'Close',
  again: 'Try again',
  /** Gentle tip shown under the card for a target sound that was missed. */
  mouthTip: {
    s: 'Smile, and keep your tongue behind your teeth: sss',
    z: 'Smile, tongue behind your teeth, and buzz: zzz',
    th: 'Gently put your tongue between your teeth: th',
  },
} as const;
