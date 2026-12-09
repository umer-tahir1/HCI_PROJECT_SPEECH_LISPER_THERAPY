# SoundSprout — MASTER PLAN (shared by all 3 devs)

> **Every agent reads this file first, then its own guide:**
> `docs/DEV_UMER.md` · `docs/DEV_ABBAS.md` · `docs/DEV_HARIS.md`
> If this file and a DEV file disagree, **this file wins**. If something is unclear, STOP and ask your human. Do not guess.

---

## 0. What we are building (one paragraph)
SoundSprout is a **React Native (Expo) mobile app** that helps children practice speaking. It serves **two kinds of children**: kids with a **lisp** (trouble with /s/, /z/, /th/) and **autistic** kids (who need calm, predictable, low-pressure practice). Some kids are both. A **parent** signs up, registers the child, and picks the child's needs and sensory preferences during a colorful animated **onboarding**. Then the child practices with big colorful **picture cards** (elephant, apple, car, plane…). The app **speaks first** ("This is an elephant. Can you say elephant?"), the child speaks, the app **listens on the phone**, finds the mistake, and gives **gentle, happy feedback** ("Great, you got it!"). Words go from **easy to hard across levels**. The app adapts to the child and switches to **Calm-Down Mode** if the child seems frustrated (autistic kids get a **lower frustration threshold**). Parents see progress in a dashboard behind a **Parental Gate**. Later it becomes a **SaaS** product.

Source: `HCI Project Proposal_SectionA_SoundSprout.docx` (repo root).

**Big rules from the proposal:**
- It's a **practice helper, not a medical tool**. No diagnosis.
- **Voice/audio NEVER leaves the phone.** We only sync numbers (scores, which words were practiced) to Supabase. No audio files, no transcripts stored anywhere.
- **No camera.**
- **A lisp is never counted as failure.** Feedback is always kind. No red, no ✗, no buzzer sounds.

---

## 1. Team & who owns what

| Dev | Role | Owns (summary) |
|---|---|---|
| **Dev Umer** | Lead / Engine / Backend | Project setup, config, shared types, Supabase, speech (TTS + STT), adaptive engine, frustration detector, **training session screen**, stores, integration, builds |
| **Dev Abbas** | Design system / Animation / Onboarding | Theme, all reusable UI components (BigButton, PictureCard, MicButton, Mascot, MouthGuide, ParentalGate…), **complete onboarding + auth screens**, Lottie/sounds/fonts |
| **Dev Haris** | Content / Child world / Parent area | Word-card library + images, levels, child Home, level map, rewards (stars, stickers, Sprout growth), Visual Schedule, **Calm-Down Mode**, child profile, **parent dashboard + settings** |

---

## 2. Tech stack (FIXED — do not swap or add libraries)

| Need | Library |
|---|---|
| App / runtime | **Expo** (latest stable SDK, created with `npx create-expo-app@latest`), **TypeScript strict** |
| Navigation | **Expo Router** (file-based routes in `app/`) |
| Build | **Development build** (`npx expo run:android` or EAS dev build). ⚠️ **Expo Go will NOT work** because the speech module is native. |
| Animation | `react-native-reanimated`, `moti`, `lottie-react-native`, `react-native-gesture-handler`, `react-native-svg`, `expo-linear-gradient`, `expo-blur` |
| Feel | `expo-haptics` |
| Confetti | `react-native-fast-confetti` |
| Fonts | `@expo-google-fonts/baloo-2` (headings), `@expo-google-fonts/nunito` (body), `expo-font` |
| Text-to-speech (app talks) | `expo-speech` |
| Speech-to-text (app listens) | `expo-speech-recognition` (on-device mode) |
| Sound effects / music | `expo-audio` |
| State | `zustand` |
| Local storage | `react-native-mmkv` (app data), `@react-native-async-storage/async-storage` (Supabase auth session only) |
| Backend | `@supabase/supabase-js`, `@react-native-community/netinfo` |
| Charts (parent dashboard) | `react-native-gifted-charts` |
| Card images | **Microsoft Fluent Emoji 3D** PNGs (MIT license) → bundled in `assets/cards/` |
| Tests | `jest-expo`, `@testing-library/react-native` |

**Install everything with `npx expo install <pkg>`** (it picks compatible versions). Only Dev Umer installs packages (see §6).

---

## 3. FILE MAP + OWNERSHIP (the most important section)

**One owner per file. You only edit files you own.** Dev Umer creates *every* file below as a placeholder during Milestone 0 (M0). After M0 is merged, each file belongs to the owner listed.

```
/ (root)
├── package.json, package-lock.json, app.json, tsconfig.json,
│   babel.config.js, eas.json, jest.config.js, .eslintrc.js,
│   .prettierrc, .gitignore, .env.example, CLAUDE.md        → UMER (frozen after M0)
│
├── app/
│   ├── _layout.tsx                    → UMER (fonts, providers, gesture root)
│   ├── index.tsx                      → UMER (redirect logic: auth? child? → where)
│   ├── (auth)/_layout.tsx             → UMER
│   ├── (auth)/sign-up.tsx             → ABBAS
│   ├── (auth)/sign-in.tsx             → ABBAS
│   ├── (auth)/forgot-password.tsx     → ABBAS
│   ├── (onboarding)/_layout.tsx       → UMER
│   ├── (onboarding)/splash.tsx        → ABBAS
│   ├── (onboarding)/welcome.tsx       → ABBAS
│   ├── (onboarding)/privacy.tsx       → ABBAS
│   ├── (onboarding)/child-name.tsx    → ABBAS
│   ├── (onboarding)/age.tsx           → ABBAS
│   ├── (onboarding)/track.tsx         → ABBAS
│   ├── (onboarding)/sensory.tsx       → ABBAS
│   ├── (onboarding)/interests.tsx     → ABBAS
│   ├── (onboarding)/calibration.tsx   → ABBAS
│   ├── (onboarding)/gate-intro.tsx    → ABBAS
│   ├── (onboarding)/ready.tsx         → ABBAS
│   ├── (child)/_layout.tsx            → UMER
│   ├── (child)/home.tsx               → HARIS
│   ├── (child)/levels.tsx             → HARIS
│   ├── (child)/stickers.tsx           → HARIS
│   ├── (child)/profile.tsx            → HARIS
│   ├── (child)/calm.tsx               → HARIS
│   ├── (child)/reward.tsx             → HARIS
│   ├── (child)/session/index.tsx      → UMER
│   ├── (parent)/_layout.tsx           → UMER (shows ParentalGate until passed)
│   ├── (parent)/index.tsx             → HARIS (dashboard)
│   ├── (parent)/children.tsx          → HARIS
│   ├── (parent)/child/[id].tsx        → HARIS
│   ├── (parent)/settings.tsx          → HARIS
│   └── (parent)/account.tsx           → HARIS
│
├── src/
│   ├── types/                         → UMER  ⚠️ SHARED CONTRACTS (frozen after M0)
│   │   ├── models.ts                  (Child, ChildSettings, WordCard, LevelDef, ...)
│   │   ├── services.ts                (service interfaces)
│   │   ├── components.ts              (PROPS of every cross-dev component)
│   │   └── index.ts
│   ├── config/                        → UMER  (frozen after M0)
│   │   ├── tracks.ts                  (lisp / autism / both / general behaviour)
│   │   └── env.ts
│   ├── services/                      → UMER
│   │   ├── index.ts                   (exports `services` — real or mock)
│   │   ├── supabase/                  (client.ts, auth.ts, childRepo.ts, settingsRepo.ts, progressRepo.ts)
│   │   ├── speech/                    (tts.ts, stt.ts)
│   │   ├── sync/                      (offline queue)
│   │   └── mocks/                     (mock versions of every service)
│   ├── store/                         → UMER  (authStore, childStore, settingsStore, sessionStore)
│   ├── engine/                        → UMER  (evaluator.ts, adaptive.ts, frustration.ts, sessionPlanner.ts, mastery.ts)
│   ├── features/session/              → UMER  (session hooks + session copy/strings)
│   │
│   ├── theme/                         → ABBAS (tokens.ts, palettes.ts, typography.ts, useTheme.ts, index.ts)
│   ├── components/ui/                 → ABBAS
│   │   ├── BigButton.tsx  ChoiceTile.tsx  PictureCard.tsx  MicButton.tsx
│   │   ├── ProgressDots.tsx  AnimatedBackground.tsx  Mascot.tsx  MouthGuide.tsx
│   │   ├── ParentalGate.tsx  Celebration.tsx  ScreenContainer.tsx
│   │   └── index.ts
│   ├── features/onboarding/           → ABBAS (onboardingStore.ts, steps.ts, strings.ts)
│   │
│   ├── components/child/              → HARIS
│   │   ├── VisualSchedule.tsx  LevelNode.tsx  LevelMap.tsx  StickerTile.tsx
│   │   ├── SproutGrowth.tsx  StarBurst.tsx  BreathingBubble.tsx  StatCard.tsx
│   │   └── index.ts
│   ├── content/                       → HARIS (words.ts, categories.ts, levels.ts, images.ts, index.ts)
│   ├── features/rewards/              → HARIS
│   ├── features/calm/                 → HARIS
│   └── features/parent/               → HARIS
│
├── supabase/migrations/               → UMER
├── __tests__/                         → each dev tests only their own code (engine tests → UMER)
├── scripts/fetch-cards.mjs            → HARIS
└── assets/
    ├── brand/                         → UMER  (app icon, splash image)
    ├── cards/                         → HARIS (word-card images)
    ├── avatars/                       → ABBAS (animal avatars for child profile)
    ├── lottie/                        → ABBAS
    ├── sounds/                        → ABBAS
    └── fonts/                         → ABBAS (only if not using @expo-google-fonts)
```

---

## 4. SHARED CONTRACTS (Umer writes these exactly at M0)

### 4.1 Models — `src/types/models.ts`
```ts
export type AgeBand = '1-5' | '6-10';
export type Track = 'lisp' | 'autism' | 'both' | 'general';   // 'general' = parent chose "Not sure"
export type TargetSound = 's' | 'z' | 'th';
export type CategoryId =
  | 'animals' | 'fruits' | 'vegetables' | 'food' | 'vehicles'
  | 'body' | 'home' | 'clothes' | 'nature' | 'toys';
export type Stage = 'seed' | 'sprout' | 'bloom';

export interface Child {
  id: string; parentId: string; name: string;
  avatar: string;                // avatar id, e.g. 'fox'
  ageBand: AgeBand; track: Track;
  interests: CategoryId[];       // favourite worlds, used to order words
  createdAt: string;
}

export interface ChildSettings {
  childId: string;
  soundOn: boolean; musicOn: boolean;
  animationLevel: 'full' | 'reduced' | 'none';
  visualIntensity: 'bright' | 'soft';
  ttsRate: number;               // 0.5 – 1.0
  voice: 'female' | 'male';
  adaptiveEnabled: boolean;      // parent can turn adaptive behaviour off
  calmModeEnabled: boolean;
  parentAssistMode: boolean;     // parent taps result instead of speech recognition
  allowOnlineSpeech: boolean;    // default false; true = allow phone's online recognizer if on-device unavailable
  baselineVolume: number;        // from calibration (expo-speech-recognition volume scale ≈ -2..10)
}

export interface WordCard {
  id: string;                    // 'elephant'
  word: string;                  // 'elephant'
  syllables: string[];           // ['el','e','phant']
  category: CategoryId;
  level: number;                 // 1..10
  targetSounds: TargetSound[];   // [] if none
  image: number;                 // require('...png') result
}

export interface LevelDef {
  level: number; stage: Stage; title: string;
  wordIds: string[];             // words used for 'autism' and 'general' tracks
  lispWordIds: string[];         // words with s/z/th used for 'lisp' and 'both' tracks
}

export type AttemptResult = 'correct' | 'close' | 'try_again' | 'no_speech';
export type DetectedIssue = 's_as_th' | 'z_as_th' | 's_as_sh' | 'th_as_f' | 'th_as_s' | 'missing_syllable' | 'unclear';

export interface Evaluation { result: AttemptResult; similarity: number; detectedIssue?: DetectedIssue; }

export interface Attempt {
  id: string; sessionId: string; childId: string; wordId: string;
  result: AttemptResult; similarity: number; detectedIssue?: DetectedIssue;
  responseMs: number; attemptNo: number; createdAt: string;
  // ⚠️ NO audio, NO transcript. Ever.
}

export interface WordProgress {
  childId: string; wordId: string; attempts: number; successes: number;
  streak: number; correctSessions: number; mastered: boolean; lastSeen: string;
}
export interface LevelProgress { childId: string; level: number; stars: 0 | 1 | 2 | 3; unlocked: boolean; completed: boolean; }

export type ScheduleStep = 'warmup' | 'practice' | 'break' | 'reward';

export interface SessionSummary {
  sessionId: string; childId: string;
  wordsPracticed: number; correct: number; close: number;
  starsEarned: number;           // 0..3 for this session
  newlyMastered: string[];       // word ids → become stickers
  levelUnlocked?: number;        // set if a new level unlocked
  calmTriggers: number; durationSec: number;
}

export interface ChildStats {
  accuracyBySound: Record<TargetSound, number>;   // 0..1
  accuracyOverall: number;                         // 0..1
  avgResponseMs: number;
  wordsMastered: number; currentLevel: number;
  minutesThisWeek: number;
  dailyMinutes: { date: string; minutes: number }[];   // last 7 days
  calmTriggers: number; sessionsCount: number;
}
```

### 4.2 Track behaviour — `src/config/tracks.ts`
```ts
export interface TrackConfig {
  wordsPerSession: number; warmupWords: number;
  correctThreshold: number; closeThreshold: number;   // similarity 0..1
  maxTriesPerWord: number;
  calmTriggerScore: number;      // frustration score that opens Calm-Down Mode
  pauseBetweenStepsMs: number;
  defaultVisualIntensity: 'bright' | 'soft';
  defaultAnimationLevel: 'full' | 'reduced' | 'none';
  defaultTtsRate: number;
  useLispWords: boolean;         // true → LevelDef.lispWordIds
  lispSubstitutionIsCorrect: boolean;  // autism-only: a lisp sound still counts as correct
  scheduleAlwaysVisible: boolean;
}
```

| Setting | `lisp` | `autism` | `both` | `general` |
|---|---|---|---|---|
| wordsPerSession | 8 | 5 | 5 | 8 |
| warmupWords | 3 | 2 | 2 | 3 |
| correctThreshold | 0.75 | 0.55 | 0.55 | 0.75 |
| closeThreshold | 0.45 | 0.30 | 0.30 | 0.45 |
| maxTriesPerWord | 3 | 2 | 2 | 3 |
| **calmTriggerScore** | 4 | **2 (LOW)** | **2 (LOW)** | 4 |
| pauseBetweenStepsMs | 1000 | 2500 | 2500 | 1000 |
| defaultVisualIntensity | bright | soft | soft | bright |
| defaultAnimationLevel | full | reduced | reduced | full |
| defaultTtsRate | 0.85 | 0.7 | 0.7 | 0.85 |
| useLispWords | true | false | true | false |
| lispSubstitutionIsCorrect | false | true | false | true |
| scheduleAlwaysVisible | false | true | true | false |

### 4.3 Service interfaces — `src/types/services.ts`
```ts
export interface AuthService {
  signUp(email: string, password: string, fullName: string): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  getUserId(): Promise<string | null>;
  onAuthChange(cb: (userId: string | null) => void): () => void;
}
export interface ChildRepo {
  list(): Promise<Child[]>;
  create(input: Omit<Child, 'id' | 'parentId' | 'createdAt'>, settings: Omit<ChildSettings, 'childId'>): Promise<Child>;
  update(id: string, patch: Partial<Child>): Promise<Child>;
  remove(id: string): Promise<void>;
}
export interface SettingsRepo {
  get(childId: string): Promise<ChildSettings>;
  update(childId: string, patch: Partial<ChildSettings>): Promise<ChildSettings>;
}
export interface ProgressRepo {
  startSession(childId: string): Promise<string>;                 // returns sessionId
  logAttempt(a: Omit<Attempt, 'id' | 'createdAt'>): Promise<void>;
  endSession(summary: SessionSummary): Promise<void>;
  getWordProgress(childId: string): Promise<WordProgress[]>;
  getLevelProgress(childId: string): Promise<LevelProgress[]>;
  getStats(childId: string): Promise<ChildStats>;
  resetChild(childId: string): Promise<void>;
}
export interface TtsService {
  speak(text: string, opts?: { rate?: number; onDone?: () => void }): Promise<void>;  // resolves when finished
  speakSyllables(syllables: string[], opts?: { rate?: number }): Promise<void>;
  stop(): void;
}
export interface SttService {
  isAvailable(): Promise<{ onDevice: boolean; online: boolean }>;
  requestPermission(): Promise<boolean>;
  listen(opts: { targetWord: string; timeoutMs?: number }): Promise<{ transcripts: string[]; durationMs: number }>;
  onVolume(cb: (v: number) => void): () => void;                  // live mic level for UI + frustration
  calibrate(durationMs: number): Promise<{ baselineVolume: number }>;
  stop(): void;
}
export interface Services {
  auth: AuthService; children: ChildRepo; settings: SettingsRepo;
  progress: ProgressRepo; tts: TtsService; stt: SttService;
}
```
`src/services/index.ts` exports `services: Services`. If `EXPO_PUBLIC_USE_MOCKS=true` → mock versions (in-memory, instant, fake data). **Abbas and Haris build everything against mocks first.**

### 4.4 Cross-dev component props — `src/types/components.ts`
These signatures are **frozen**. The owner fills in the body; nobody renames or changes props without all 3 agreeing.
```ts
// ABBAS builds, others use
export interface BigButtonProps { label?: string; icon?: React.ReactNode; onPress: () => void;
  variant?: 'primary' | 'secondary' | 'soft'; size?: 'md' | 'lg' | 'xl'; disabled?: boolean; accessibilityLabel: string; }
export interface ChoiceTileProps { label: string; image?: number; emoji?: string; selected: boolean; onPress: () => void; }
export interface PictureCardProps { card: WordCard; state: 'idle' | 'listening' | 'success' | 'close' | 'retry';
  size?: 'sm' | 'md' | 'lg'; showWord?: boolean; highlightSyllable?: number; onPress?: () => void; }
export interface MicButtonProps { listening: boolean; volume: number; disabled?: boolean; onPress: () => void; }
export interface ProgressDotsProps { total: number; current: number; }
export interface AnimatedBackgroundProps { variant?: 'default' | 'calm' | 'celebrate'; }
export interface MascotProps { mood: 'idle' | 'happy' | 'cheer' | 'thinking' | 'calm' | 'sleepy'; size?: number; }
export interface MouthGuideProps { sound: TargetSound; playing: boolean; size?: number; }
export interface ParentalGateProps { onPass: () => void; onCancel: () => void; }
export interface CelebrationProps { visible: boolean; intensity: 'small' | 'big'; onDone?: () => void; }
export interface ScreenContainerProps { children: React.ReactNode; background?: AnimatedBackgroundProps['variant']; scroll?: boolean; }

// HARIS builds, others use
export interface VisualScheduleProps { steps: ScheduleStep[]; current: number; }
export interface StarBurstProps { stars: 0 | 1 | 2 | 3; }
export interface SproutGrowthProps { stage: 0 | 1 | 2 | 3 | 4 | 5; animateTo?: number; }
export interface LevelNodeProps { level: LevelDef; progress?: LevelProgress; onPress: () => void; }
export interface StickerTileProps { card: WordCard; unlocked: boolean; }
export interface BreathingBubbleProps { cycleMs?: number; }
```

### 4.5 Content API — `src/content/index.ts` (Haris builds, Umer's engine uses)
```ts
export const WORDS: WordCard[];
export const LEVELS: LevelDef[];                 // 10 levels
export const CATEGORIES: { id: CategoryId; label: string; image: number }[];
export function getWord(id: string): WordCard;
export function getLevelWords(level: number, track: Track): WordCard[];
```

### 4.6 Theme API — `src/theme/index.ts` (Abbas builds, everyone uses)
```ts
export function useTheme(): {
  colors: { background: string; surface: string; primary: string; secondary: string; accent: string;
            success: string; gentle: string; text: string; textMuted: string; calm: string; border: string; };
  spacing: (n: number) => number;                 // spacing(1) = 4
  radius: { sm: number; md: number; lg: number; pill: number };
  font: { heading: string; body: string; size: { sm: number; md: number; lg: number; xl: number; xxl: number } };
  touch: { min: number; child: number };          // 64 / 88 (ages 1-5) or 64 (ages 6-10)
  motion: { enabled: boolean; reduced: boolean }; // from settings + OS Reduce Motion
};
```
⚠️ There is **no red/error color token on purpose**. `gentle` (warm yellow) is used for "close / try again".

### 4.7 Navigation contract
| From | To | How |
|---|---|---|
| `app/index.tsx` | no user → `/(onboarding)/splash`; user but no child → `/(onboarding)/child-name`; else → `/(child)/home` | `<Redirect>` |
| Onboarding `welcome` | `/(auth)/sign-up` (or sign-in link) | `router.push` |
| After sign-up/sign-in | `/(onboarding)/privacy` (if no child yet) else `/(child)/home` | `router.replace` |
| Onboarding `ready` | `/(child)/home` | `router.replace` |
| Home "Play" | `/(child)/session` | `router.push` |
| Session (frustration) | `/(child)/calm` | `router.push`; Calm screen "I'm ready" → `router.back()` |
| Session end | `/(child)/reward` | `router.replace`; reward screen reads `useSessionStore().lastSummary` |
| Home parent icon | `/(parent)` | `router.push` (layout shows ParentalGate first) |

---

## 5. Supabase (Umer sets up; others only call `services.*`)

Tables (all have Row-Level Security: a parent can only see rows of their own children):
- `profiles` (id = auth user id, full_name, **plan** `'free' | 'pro'` default `'free'` ← SaaS hook, created_at)
- `children` (id, parent_id, name, avatar, age_band, track, interests text[], created_at)
- `child_settings` (child_id PK + all ChildSettings fields)
- `sessions` (id, child_id, started_at, ended_at, words_practiced, correct, close, stars_earned, calm_triggers, duration_sec)
- `attempts` (id, session_id, child_id, word_id, result, similarity, detected_issue, response_ms, attempt_no, created_at) — **no audio, no transcript columns**
- `word_progress` (child_id + word_id PK, attempts, successes, streak, correct_sessions, mastered, last_seen)
- `level_progress` (child_id + level PK, stars, unlocked, completed)

**Write local first** (MMKV) → offline queue syncs to Supabase when internet is back. The app must work in airplane mode after login.

Keys: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env` (never committed). Umer shares them privately with the team.

---

## 6. 🚫 NO-MERGE-CONFLICT RULES (read twice)

1. **One owner per file.** The file map in §3 is the law. Need a change in someone else's file? Write it in your PR description or message the owner. **Never edit it yourself.**
2. **Frozen files after M0 (only Umer edits):** `package.json`, lockfile, `app.json`, `babel.config.js`, `tsconfig.json`, `eas.json`, every `_layout.tsx`, `app/index.tsx`, everything in `src/types/` and `src/config/`.
3. **No new packages on your branch.** All libraries are installed at M0. Need one? Ask Umer → he adds it on `main` → everyone rebases.
4. **Every route file and every cross-dev component already exists after M0 as a placeholder with its final props.** Owners only fill in the body. **Never rename, move, or delete** a file from the map. Never change a props interface.
5. **No shared barrel files.** Each folder has its own `index.ts`, owned by that folder's owner. There is no root `src/index.ts`.
6. **Separate asset folders** (see §3). Don't drop files into someone else's asset folder.
7. **Text/copy lives in your own feature folder** (`src/features/<yours>/strings.ts`), not one big shared strings file.
8. **Rebase every morning:** `git checkout main && git pull && git checkout <your-branch> && git rebase main`.
9. **Small PRs**, one feature each. Merge order if several land the same day: **Umer → Abbas → Haris**.
10. **Theme tokens only.** Use `useTheme()`. Never hard-code a color, font, or size. Then theme changes never touch other people's files.
11. **Need a new screen or component that is not in the map?** Put it inside your own folder (e.g. `src/components/child/NewThing.tsx`). Need a new *route*? Ask Umer (layouts are frozen).
12. **Before M0 is merged**, Abbas and Haris may only work in: Haris → `scripts/fetch-cards.mjs`, `assets/cards/`; Abbas → `assets/lottie/`, `assets/sounds/`, `assets/avatars/`. (Umer must NOT create files in those folders.)

---

## 7. HCI RULES CHECKLIST (every screen, every dev — this is graded!)

Maps to proposal §6. Tick these before every PR.

1. **Fitts's Law** — touch targets ≥ 64 dp; for ages 1–5 ≥ 88 dp (`theme.touch.child`). Main actions sit in the **lower half** of the screen (thumb reach).
2. **Hick's Law** — child screens show **max 3 choices**. Onboarding (parent) screens max 4–5 tiles.
3. **Recognition over recall** — pictures and icons, not menus or long text.
4. **Gentle feedback** — NEVER red, ✗, "wrong", buzzer. Misses get "Nice try! Let's do it together." Use `colors.gentle`, not red.
5. **No-reading mode** — ages 1–5: every instruction is **spoken (TTS) + pictured**. Ages 6–10: text and phonetic hint also shown.
6. **Sensory control** — respect `animationLevel` + OS Reduce Motion (`theme.motion`), `soundOn`, `musicOn`, `visualIntensity: 'soft'` (pastel, low saturation, quieter).
7. **Consistency** — same layout every session; mic button always in the same spot; Visual Schedule always at the top of the session.
8. **Visibility of system status** — the child always sees what's happening: app speaking (Mascot talks), listening (mic pulses with volume ring), thinking, done.
9. **Error tolerance** — accidental taps never lose progress. Exiting a session needs **press-and-hold**. Progress autosaves after every attempt.
10. **Parental Gate** — settings, data reset, account, track change are behind the gate.
11. **Disclaimer** — onboarding and parent area show: *"SoundSprout is a practice helper, not a medical tool. Please work with a speech-language pathologist for therapy."*
12. **Accessibility** — every touchable has `accessibilityLabel` + `accessibilityRole`; text contrast ≥ 4.5:1; fonts scale.
13. **Predictability for autistic kids** — no surprise sounds, no sudden flashes, no timers that rush, transitions announced ("Next, we'll see a new friend!").

---

## 8. Git workflow
- `main` is always runnable.
- Branches: `umer/<feature>`, `abbas/<feature>`, `haris/<feature>` (e.g. `abbas/onboarding-track-screen`).
- Commit small and often. Message style: `feat(onboarding): add track selection screen`.
- Open a PR into `main`; one other dev skims it; then merge.
- Never commit `.env`, keys, or `node_modules`.

---

## 9. Milestones

| Milestone | Who | What | Done when |
|---|---|---|---|
| **M0 Foundation** (days 1–2) | Umer | Scaffold, all libs, all placeholder files from §3, contracts §4, mocks, Supabase tables, app runs on Android | `main` has the skeleton; every route opens a placeholder screen; Abbas & Haris pulled it |
| **M1 Parallel build** (week 1–2) | All | Each dev builds their guide's tasks **against mocks** | Each feature works with `EXPO_PUBLIC_USE_MOCKS=true` |
| **M2 Integration** (week 3) | All, led by Umer | Switch to real services; full flow works end-to-end | Register → onboard → session → reward → parent dashboard, with real data in Supabase |
| **M3 Polish & demo** (week 4) | All | Test on a mid-range Android phone, HCI checklist §7, demo script, APK build | Demo runs without crashes; APK installed on 2 phones |

## 10. Demo script for class (everyone presents their part)
1. **Abbas** — onboarding: parent signs up, adds "Ali, 4 years, Autism", sensory prefs, calibration → celebration.
2. **Umer** — training: elephant card, app speaks, child speaks, feedback; show a "close" attempt with the mouth guide; trigger Calm Mode by staying silent/tapping fast.
3. **Haris** — reward screen, sticker book, level map, then parent dashboard (accuracy per sound, chart) and settings override.
4. Switch to a second child with **Lisp** track to show the different words, thresholds, and brighter UI.

## 11. Later (SaaS — NOT for the class demo)
Payments (RevenueCat), `pro` plan features (multiple children > 2, detailed reports, SLP share link), web parent portal, more languages. The `profiles.plan` column already exists so this can be added without breaking anything.
