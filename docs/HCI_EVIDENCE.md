# HCI evidence

Each design rule SoundSprout set for itself, what the app does about it, and where to check. "Partly" means we found a gap; the gap is described, not hidden.

[Back to the README](../README.md) | [Cognitive walkthrough](WALKTHROUGH.md)

| # | Principle | What the app does | Status | Proof |
|---|---|---|---|---|
| 1 | **Fitts's Law** | Touch targets start at 64 dp. The main child buttons grow to 88 dp for ages 1 to 5, and the main action sits low on the screen, near the thumb. | Partly: "Hold to stop" stays at 64 dp for the youngest children, and the game buttons sit higher up | [tokens.ts](../src/theme/tokens.ts), [theme.test.ts](../__tests__/theme.test.ts) |
| 2 | **Hick's Law** | A practice session offers one action at a time. Setup shows at most four picture tiles at once. | Partly: adding Games gave Home four choices, one more than our limit of three | [SessionScreen.tsx](../src/features/session/SessionScreen.tsx), [home.tsx](<../app/(child)/home.tsx>) |
| 3 | **Recognition over recall** | Every word has a picture. The session plan, levels and stickers are pictures too. | Met | [Ali's session](media/ali-1-listen.jpg), [level map](media/mia-4-levels.jpg) |
| 4 | **Gentle feedback** | A miss turns the card border warm yellow and says "Nice try! Let us do it together." The palette has no red or error colour. | Met | [strings.ts](../src/features/session/strings.ts), [palettes.ts](../src/theme/palettes.ts), [screen](media/mia-2-mouth-tip.jpg) |
| 5 | **Use without reading** | For ages 1 to 5, Home and practice sessions are spoken and pictured. Ages 6 to 10 also see the text and a mouth tip. | Partly: game instructions are written, so a young child needs a grown-up the first time | [SessionScreen.tsx](../src/features/session/SessionScreen.tsx), [games.tsx](<../app/(child)/games.tsx>) |
| 6 | **Sensory control** | A parent sets sounds, music, movement, colours, voice and voice speed. The phone's Reduce Motion setting is respected. | Met | [settings.tsx](<../app/(parent)/settings.tsx>), [theme.test.ts](../__tests__/theme.test.ts), [screen](media/parent-5-settings.jpg) |
| 7 | **Consistency** | The microphone never moves during a session, and the session plan is always at the top. | Met | [SessionScreen.tsx](../src/features/session/SessionScreen.tsx) |
| 8 | **Visibility of system status** | The microphone turns green and shows a volume ring while the app listens. Dots show how many words are left. | Met | [listening](media/ali-1-listen.jpg), [praise](media/ali-2-praise.jpg) |
| 9 | **Error tolerance** | Leaving practice needs a 1.5 second hold. Progress is saved after every attempt. | Partly: one tap on "Leave round" ends a game round | [HoldToExit.tsx](../src/features/session/HoldToExit.tsx), [session.test.ts](../__tests__/session.test.ts) |
| 10 | **Parental gate** | Settings, progress and account sit behind a multiplication question with a typed answer. | Met, after a fix | [ParentalGate.tsx](../src/components/ui/ParentalGate.tsx), [parentalGate.test.ts](../__tests__/parentalGate.test.ts), [screen](media/parent-1-gate.jpg) |
| 11 | **Honest about its role** | Setup and the parent area say that the app is a practice helper and not a medical tool. | Met | [strings.ts](../src/features/parent/strings.ts), [privacy.tsx](<../app/(onboarding)/privacy.tsx>) |
| 12 | **Accessibility** | Main text has a contrast of at least 4.5:1 in both palettes, checked by a test. Buttons have spoken labels, and content scrolls when the phone uses large text. | Partly: finished steps in the session plan are too faint (2.37:1), and nobody has tested with TalkBack yet | [theme.test.ts](../__tests__/theme.test.ts), [largeText.test.ts](../__tests__/largeText.test.ts), [FIXES.md](../FIXES.md) |
| 13 | **Predictability** | Every session runs warm-up, practice, break, prize. The voice announces the next word, and the autism track waits 2.5 seconds between words. | Met | [sessionPlanner.ts](../src/engine/sessionPlanner.ts), [tracks.ts](../src/config/tracks.ts) |

**Result: 8 of 13 rules met, 5 partly met.** The gaps are listed as open problems in the [walkthrough](WALKTHROUGH.md).

## How the two tracks differ

These values come straight from [tracks.ts](../src/config/tracks.ts).

| | Lisp track (Mia) | Autism track (Ali) |
|---|---|---|
| Words per session | 8 | 5 |
| Warm-up words | 3 | 2 |
| Tries per word | 3 | 2 |
| Pause between words | 1 second | 2.5 seconds |
| Listening time | 6 seconds | 9 seconds |
| Match needed for "correct" | 75% | 55% |
| Frustration points that open Calm-Down Mode | 4 | 2 |
| Colours and movement | Bright, full | Soft, reduced |
| Words chosen | Words with s, z or th | Everyday words |
| A lisp sound such as "thun" for "sun" | Gets a mouth tip and another try | Accepted as correct |
