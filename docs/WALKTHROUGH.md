# Cognitive walkthrough

> **Draft: the project team must check this page before it counts as final.**

[Back to the README](../README.md) | [HCI evidence](HCI_EVIDENCE.md)

## Method

A cognitive walkthrough is an inspection method. The evaluators go through a task step by step and ask, at each step, whether a first-time user would succeed. It does not involve real users.

We inspected the app's screens, running on sample data, together with the code behind them. At each step we asked the four standard questions:

1. Will the user try to do the right thing?
2. Will the user notice that the action is available?
3. Will the user connect the action with the goal?
4. After the action, will the user see progress?

**What this cannot show:** how real children behave. No child, parent or therapist has tested SoundSprout yet. That is our next step.

## Personas

The personas are fictional. We wrote them to represent the people the app is for.

| Persona | Situation | Needs |
|---|---|---|
| **Ali**, age band 1 to 5, autism track | Cannot read yet. Finds noise, surprise and repeated failure hard. | The same order every time, few choices, a way to calm down |
| **Mia**, age band 6 to 10, lisp track | Reads short sentences. Says "th" for "s" or "z". | A clear tip for the sound, more tries, a visible reward |
| **Ali's parent** | Little time. Worried about privacy and about upsetting Ali. | Fast setup, honest progress, control over the app |

## Task 1: Ali completes a practice session

| Step | Try? | Notice? | Connect? | Progress? | Observation |
|---|---|---|---|---|---|
| Press Play on Home | Yes | Yes | Yes | Yes | Play is the largest button, and the voice tells Ali to press it |
| Choose between the other buttons | Partly | Yes | Partly | Yes | **W1.** Home has four choices, above our limit of three |
| Listen to the word and say it | Yes | Yes | Yes | Yes | The microphone turns green and pulses |
| Finish and see the prize | Yes | Yes | Yes | Yes | The plan at the top has already shown that a prize comes last |

## Task 2: Ali becomes frustrated and recovers

| Step | Try? | Notice? | Connect? | Progress? | Observation |
|---|---|---|---|---|---|
| Tap the screen quickly | Yes | Yes | Not needed | Yes | Ali does not have to ask for help. Three fast taps open Calm-Down Mode |
| Breathe with the bubble | Yes | Yes | Yes | Yes | The bubble grows and shrinks, with no timer |
| Press "I am ready" | Yes | Yes | Yes | Yes | The same word returns and earlier progress is kept |
| Become frustrated during a game | Yes | No | No | No | **W2.** The games have no Calm-Down Mode |

## Task 3: Mia practises a difficult sound

| Step | Try? | Notice? | Connect? | Progress? | Observation |
|---|---|---|---|---|---|
| Say "cheese" unclearly | Yes | Yes | Yes | Yes | The border turns yellow. Nothing says "wrong" |
| Follow the mouth tip | Yes | Yes | Partly | Yes | The tip uses words, a face and a bee. Whether it changes how a child speaks is not tested |
| Play Treasure Hunt | Partly | Yes | Yes | Yes | **W3.** The instructions are written only. Mia can read them, Ali cannot |
| Leave a game round by accident | Not needed | Yes | Yes | No | **W4.** One tap ends the round. Practice sessions need a hold |

## Task 4: The parent sets up and follows progress

| Step | Try? | Notice? | Connect? | Progress? | Observation |
|---|---|---|---|---|---|
| Choose a practice type | Yes | Yes | Yes | Yes | "Not sure" is an option, so no diagnosis is needed |
| Accept the sensory settings | Yes | Yes | Yes | Yes | Good defaults are already selected |
| Open the grown-up area | Yes | Yes | Yes | Yes | The question is quick for an adult |
| Read the progress | Yes | Yes | Yes | Yes | Four numbers, one bar for clear speech and one weekly chart |
| Delete a child's data | Yes | No | No | No | **W5.** History can be reset, but the app has no button to delete a child or the account |

## Problems found and fixed

| Problem | How we found it | Fix |
|---|---|---|
| The parental gate could be guessed. Tapping the first answer opened it in 10 of 12 tries. | UI test with real clicks | The parent now types the answer |
| Tapping the microphone early lost the child's word, which could open Calm-Down Mode by mistake. | Code audit | The app now asks for the final result first |
| The privacy text promised more than the app does. | Code audit | The text now names the saved data and explains online recognition |
| Buttons covered content on small phones and with large text. | UI test at 360×640 and 1.3× text | Content now scrolls and pictures shrink |

Details, tests and commits are in [FIXES.md](../FIXES.md).

## Problems still open

| ID | Problem | Severity | Suggested fix |
|---|---|---|---|
| W5 | No way in the app to delete a child or the account | High | Add delete buttons behind the parental gate |
| W2 | No Calm-Down Mode in the games | High for Ali | Use the same frustration rules as in practice sessions |
| W3 | Game instructions are not spoken | Medium | Read the goal aloud for ages 1 to 5 |
| W1 | Four choices on Home | Medium | Move Games or Levels inside another page |
| W4 | One tap leaves a game round | Low | Use the same press-and-hold as in practice sessions |
| 5 | Sync can lose progress after some server errors | High | Planned as fix 5 in [FIXES.md](../FIXES.md) |

## Next step: testing with people

1. Three to five adults try setup and one session, to find basic problems.
2. A speech-language pathologist reviews the words, the mouth tips and the feedback.
3. With parental consent, a small group of children tries the app with a parent present.
