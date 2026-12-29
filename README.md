# SoundSprout

**A speech practice app that changes to fit the child: calm and predictable for autistic children, focused on s, z and th for children with a lisp.**

![Ali's practice screen in soft colours beside Mia's in bright colours. Ali gets 5 words with 2.5 second pauses. Mia gets 8 words with 1 second pauses and a mouth tip.](docs/media/hero.jpg)

[Visit the website](https://umer-tahir1.github.io/HCI_PROJECT_SPEECH_LISPER_THERAPY/) | [Get the Android demo](https://github.com/umer-tahir1/HCI_PROJECT_SPEECH_LISPER_THERAPY/actions/workflows/android-demo.yml) (open the newest green build; GitHub sign-in needed) | [HCI evidence](docs/HCI_EVIDENCE.md) | [Cognitive walkthrough](docs/WALKTHROUGH.md)

CS337 HCI project by Umer Tahir, Ibrahim, Abbas and Haris.

## Where to find each graded aspect

| # | Aspect | Section |
|---|---|---|
| 1 | A real problem worth solving | [The problem](#the-problem) |
| 2 | Background, motivation and users | [The problem](#the-problem), [The people](#the-people), [Use cases](#use-cases) |
| 3 | Objectives, scope, features and constraints | [Objectives and scope](#objectives-and-scope) |
| 4 | What kind of intelligence | [How it is intelligent](#how-it-is-intelligent) |
| 5 | To what extent | [How far the intelligence goes](#how-far-the-intelligence-goes) |
| 6 | Accessibility, inclusivity and HCI principles | [Accessibility and HCI](#accessibility-and-hci) |
| 7 | Ethical and privacy concerns | [Ethics and privacy](#ethics-and-privacy) |
| 8 | How it evolves as it learns | [How it could evolve](#how-it-could-evolve) |
| 9 | Graphics and visual design | [Visual design](#visual-design) |

## The problem

Speech gets better with regular practice, and most of that practice happens at home. It is hard to keep up. Parents often do not know how to correct a sound kindly, and a child who hears "wrong" too often stops trying.

- In the United States, 8 to 9% of young children have a speech sound disorder ([NIDCD](https://www.nidcd.nih.gov/health/statistics/quick-statistics-voice-speech-language)).
- About 1 in 127 people worldwide had autism in 2021 ([WHO](https://www.who.int/news-room/fact-sheets/detail/autism-spectrum-disorders)).

These groups can need opposite things. Bright rewards and a quick pace may motivate one child and overwhelm another. An app with one fixed style will fail one of them, so SoundSprout adapts its pace, words, colours and patience to the child.

## The people

| | Who | What they need |
|---|---|---|
| **Ali** | Age band 1 to 5, autism track. Cannot read yet. | The same order every time, soft colours, a way to calm down |
| **Mia** | Age band 6 to 10, lisp track. | Words with s, z and th, a tip for the sound, more tries |
| **The parent** | Sets up the app and follows progress. | Fast setup, honest numbers, control over sound and privacy |

Ali and Mia are fictional personas and match the app's sample data. Some children need both kinds of help, so the app also has a "both" track, and a general one for parents who are not sure.

## Use cases

The screens come from the web version of the app, running on sample data.

### 1. Ali practises without surprises

Ali presses Play. The plan at the top shows what will happen: warm-up, practice, break, prize. The app says each word first, waits, and listens. Five words later, Ali has two new stickers.

| 1. The app listens | 2. Ali gets it | 3. A quiet break | 4. The prize |
|---|---|---|---|
| <img src="docs/media/ali-1-listen.jpg" width="190" alt="A car card with a green microphone that is listening"> | <img src="docs/media/ali-2-praise.jpg" width="190" alt="The car card with a green border after a correct word"> | <img src="docs/media/ali-3-break.jpg" width="190" alt="A calm blue screen during the break step"> | <img src="docs/media/ali-4-reward.jpg" width="190" alt="Three stars, two new stickers and a message that level 2 is open"> |

### 2. Mia works on a difficult sound

Mia says "cheese", and the z is not clear. The app does not say "wrong". The border turns yellow, a smiling mouth and a bee show the sound, and Mia tries again.

| 1. Mia says "cheese" | 2. A tip, not a cross | 3. The next try works | 4. New levels open |
|---|---|---|---|
| <img src="docs/media/mia-1-listen.jpg" width="190" alt="A cheese card while the app listens"> | <img src="docs/media/mia-2-mouth-tip.jpg" width="190" alt="Yellow border with the tip: smile, tongue behind your teeth, and buzz"> | <img src="docs/media/mia-3-praise.jpg" width="190" alt="Green border with the words Yes! Well done!"> | <img src="docs/media/mia-4-levels.jpg" width="190" alt="A level map with levels 1 and 2 completed and level 3 open"> |

### 3. Ali has had enough

Ali starts tapping the screen quickly. The app treats this as a sign of frustration, stops the practice and opens Calm-Down Mode. There is no timer. When Ali is ready, the same word is waiting and nothing is lost.

| 1. Fast taps | 2. Breathe in | 3. Breathe out | 4. Back to the same word |
|---|---|---|---|
| <img src="docs/media/calm-1-before.jpg" width="190" alt="A dog card during practice"> | <img src="docs/media/calm-2-breathe-in.jpg" width="190" alt="A large breathing bubble that says Breathe in"> | <img src="docs/media/calm-3-breathe-out.jpg" width="190" alt="A smaller breathing bubble that says Breathe out"> | <img src="docs/media/calm-4-back.jpg" width="190" alt="The same dog card after the calm break"> |

### 4. A parent takes control

A typed multiplication question keeps children out of the grown-up area. The parent picks a practice type, and the app suggests matching sound and colour settings. Later, the dashboard shows progress, and any setting changes the next session.

| 1. Grown-ups only | 2. What would help? | 3. Sounds and colours | 4. Progress |
|---|---|---|---|
| <img src="docs/media/parent-1-gate.jpg" width="190" alt="A multiplication question with a box for the answer"> | <img src="docs/media/parent-2-track.jpg" width="190" alt="Four choices: lisp, autism, both, not sure"> | <img src="docs/media/parent-3-sensory.jpg" width="190" alt="Settings for sounds, music, movement and colours"> | <img src="docs/media/parent-4-dashboard.jpg" width="190" alt="A dashboard with words mastered, answer time, calm breaks and minutes per day"> |

### 5. Practice becomes a game

Each clear word moves the game forward. A miss never takes anything away.

| Monkey Swing | Word Train | Treasure Hunt |
|---|---|---|
| <img src="docs/media/game-1-swing.jpg" width="190" alt="A monkey on a rope moves towards bananas above a sock card"> | <img src="docs/media/game-2-train.jpg" width="190" alt="A train carries a horse and a bowl of rice above a dice card"> | <img src="docs/media/game-3-treasure.jpg" width="190" alt="A treasure row above two pictures, with the instruction Find the dress"> |
| Say words to reach the bananas | Say words to load the train | Find the picture, then say it |

## Objectives and scope

**Objectives**
1. Let a child practise words alone or with a parent, with kind feedback every time.
2. Fit the pace, words and look to the child's needs.
3. Notice frustration early and offer a calm break.
4. Give parents clear progress and full control.
5. Keep the child's voice private.

**Features**
- 172 picture words in 10 categories and 12 levels
- Practice sessions with speech recognition and mouth tips
- Calm-Down Mode with guided breathing
- Three games, stickers, stars and a plant that grows
- Parent dashboard, settings and several children per account

**Out of scope:** diagnosis, therapy plans, recording, and languages other than English.

**Constraints**
- It is a practice helper, not a medical tool.
- Recognition on the phone needs an offline English speech model. Without one, a parent taps the result.
- A recogniser may correct a child's lisp by itself, so the app does not claim to measure a lisp.
- It has been tested on Android only.

## How it is intelligent

| Type | What the interface does | What it reacts to |
|---|---|---|
| **Adaptive** | Speaks slower or a little faster, repeats a missed word in syllables, and opens new levels | The child's last five answers, misses and stars |
| **Emotional** | Opens Calm-Down Mode | Misses, silence and fast tapping |
| **Predictive, in a small way** | Puts words the child is likely to enjoy first | Interests chosen by the parent |

```mermaid
flowchart TD
  A[App says the word] --> B[Child answers]
  B --> C{How close was it?}
  C -->|Correct| D[Praise, then the next word]
  C -->|Close| E[Kind words and another try]
  C -->|Missed or silent| F[Slow syllables and another try]
  E --> G{Signs of frustration?}
  F --> G
  G -->|Below the child's limit| A
  G -->|Limit reached| H[Calm-Down Mode]
  H -->|I am ready| A
```

After the last try, the app moves on kindly, so a child is never stuck. Each miss or silence adds one point, and a burst of three fast taps adds two. Good answers take points away. Ali's limit is 2 points and Mia's is 4.

## How far the intelligence goes

SoundSprout uses fixed rules, not a trained model. We chose this on purpose:

- **Parents can understand it.** Every reaction has a reason that can be explained in one sentence.
- **Parents can switch it off.** "Adapt to my child" and "Calm-Down Mode" are separate settings.
- **It needs no training data.** We did not collect recordings of children.

**What it does not do:** it does not recognise emotions from a face or voice, it does not swap words in the middle of a session, and it does not learn new rules by itself. It reacts to signs of frustration and can misread them.

The rules are in [`src/engine`](src/engine), with [automated tests](__tests__/engine.test.ts).

## Accessibility and HCI

| Principle | In the app |
|---|---|
| Fitts's Law | Targets of at least 64 dp, and 88 dp main buttons for ages 1 to 5 |
| Hick's Law | One action at a time during practice |
| Recognition over recall | Pictures for every word, step and level |
| Visibility of status | The microphone turns green and pulses while it listens |
| Error tolerance | Hold to leave practice, and saving after every attempt |
| Accessibility | Main text contrast of at least 4.5:1, spoken labels, support for large text and Reduce Motion |
| Inclusivity | Four tracks, use without reading, and a parent mode for children the microphone does not understand |

**How we validated it**
- **Cognitive walkthrough** with three personas and four tasks. It found five new problems. [Read the walkthrough](docs/WALKTHROUGH.md).
- **UI test** of all 26 screens on two screen sizes. It showed that the parental gate could be guessed in 10 of 12 tries, so we changed it to a typed answer.
- **192 automated tests**, including colour contrast, touch sizes and the calm rules.

Measured against our own 13 rules, the app meets 8 and partly meets 5. [See the proof for each rule](docs/HCI_EVIDENCE.md). No child, parent or therapist has tested it yet. That is the most important next step.

## Ethics and privacy

```mermaid
flowchart LR
  subgraph phone[On the phone]
    V[Child's voice] --> R[Speech recognition]
    R --> S[Score]
  end
  S --> DB[(Parent's account)]
  P[Name, animal, age group, practice type, interests, settings] --> DB
  R -.->|Only if a parent allows online recognition| O[Phone's speech service]
```

| Concern | What we do | What remains |
|---|---|---|
| A child's voice is personal | Recordings and transcripts are never saved. Recognition runs on the phone by default. | If a parent allows online recognition, the phone's speech service receives the voice |
| A practice type such as "autism" is sensitive | Database rules let a parent see only their own children | The app has no button yet to delete a child or the account |
| Parents may see it as a diagnosis | Setup and the parent area say it is not a medical tool | The wording needs a therapist's review |
| A wrong score can discourage a child | A miss gets help and kind words, never a cross | Recognition can be unfair to some voices and accents, and we have not measured this |
| Rewards can create pressure | Every finished session earns a star, and nothing is taken away | The effect on children is not tested |

## How it could evolve

Nothing in this section is built yet.

1. **Learn each child's rhythm.** Adjust the pause, the number of words and the calm limit from that child's own sessions.
2. **Predict difficult words.** Use past answers to plan reviews just before a word is forgotten.
3. **Notice frustration earlier.** Learn which signs come before a calm break for each child.
4. **Explain itself.** Tell the parent what changed and why, with a button to undo it.
5. **Involve therapists.** Let a parent share a summary and receive a word list.

Learning would stay on the phone, start only with a parent's consent, and never change a limit without telling the parent.

## Visual design

- **Colour carries meaning.** Two full palettes, bright and soft, share the same roles. Green means success and yellow means "try again". Red is never used for feedback.
- **One picture style.** Cards, animals and rewards use the same rounded 3D pictures, so a child learns one visual language.
- **Movement explains.** The card grows for success, the bubble sets the breathing pace, and the sprout grows with each group of learned words. Everything can be reduced or stopped.
- **Friendly, readable type.** Baloo 2 for headings and words, Nunito for sentences.

## Run it yourself

```bash
npm install
cp .env.example .env
npm run web
```

This starts the web version with sample data and a pretend child, so no account or microphone is needed. Confetti may not work on the web. For a phone, use the Android demo above.

Built with React Native, Expo, TypeScript and Supabase. The [master plan](docs/00_MASTER_PLAN.md) explains the structure, and [FIXES.md](FIXES.md) lists known problems, including one where sync can lose progress after some server errors.

## Credits

Umer Tahir, Ibrahim, Abbas and Haris, for CS337 HCI.

Pictures: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji), MIT license. Fonts: Baloo 2 and Nunito from Google Fonts.

*SoundSprout is a practice helper, not a medical tool. Please work with a speech-language pathologist for therapy.*
