import { fireEvent, render, screen } from '@testing-library/react-native';
import { createElement } from 'react';
import { ParentalGate } from '../src/components/ui/ParentalGate';
import { isRightAnswer, makeGateQuestion } from '../src/components/ui/parentalGateQuestion';

const mockSettings = { settings: null };
jest.mock('../src/store/settingsStore', () => ({
  useSettingsStore: (pick: (s: unknown) => unknown) => pick(mockSettings),
}));
jest.mock('../src/store/childStore', () => ({
  useChildStore: (pick: (s: unknown) => unknown) => pick({ activeChild: null }),
}));
jest.mock('../src/components/ui/feedback', () => ({ tapFeel: jest.fn(), playSound: jest.fn() }));

describe('makeGateQuestion', () => {
  it('asks a two-digit multiplication', () => {
    for (let i = 0; i < 200; i++) {
      const q = makeGateQuestion();
      const [a, b] = q.prompt.match(/\d+/g)!.map(Number);
      expect(a * b).toBe(q.answer);
      expect(q.answer).toBeGreaterThanOrEqual(36);
    }
  });
  it('is deterministic with a fixed random source', () => {
    expect(makeGateQuestion(() => 0.5)).toEqual(makeGateQuestion(() => 0.5));
  });
});

describe('isRightAnswer', () => {
  it('accepts only the exact number', () => {
    expect(isRightAnswer('42', 42)).toBe(true);
    expect(isRightAnswer(' 42 ', 42)).toBe(true);
    for (const typed of ['', ' ', '4', '420', '4.2', 'abc']) {
      expect(isRightAnswer(typed, 42)).toBe(false);
    }
  });
});

describe('ParentalGate', () => {
  const answerOnScreen = () => {
    const label: string = screen.getByLabelText(/^Question:/).props.accessibilityLabel;
    const [a, b] = label.match(/\d+/g)!.map(Number);
    return a * b;
  };

  it('never shows the answer as a button to tap', async () => {
    await render(createElement(ParentalGate, { onPass: jest.fn(), onCancel: jest.fn() }));
    expect(screen.queryByText(String(answerOnScreen()))).toBeNull();
    expect(screen.queryAllByLabelText(/^Answer \d+$/)).toHaveLength(0);
  });

  it('opens with the right answer only, and clears the box after a miss', async () => {
    const onPass = jest.fn();
    await render(createElement(ParentalGate, { onPass, onCancel: jest.fn() }));
    await fireEvent.changeText(screen.getByLabelText('Your answer'), '1');
    await fireEvent.press(screen.getByLabelText('Check the answer'));
    expect(onPass).not.toHaveBeenCalled();
    expect(screen.getByText('Not quite. Here is a new one.')).toBeTruthy();
    expect(screen.getByLabelText('Your answer').props.value).toBe('');

    await fireEvent.changeText(screen.getByLabelText('Your answer'), String(answerOnScreen()));
    await fireEvent.press(screen.getByLabelText('Check the answer'));
    expect(onPass).toHaveBeenCalledTimes(1);
  });
});
