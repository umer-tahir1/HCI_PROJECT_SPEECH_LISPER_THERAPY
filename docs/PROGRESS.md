# SoundSprout — Progress

> **Update this file as you go.** Tick a box as soon as a step is finished, recalculate the percentages, add a line to the **Work log**, and include the change in your next push.
> The steps match the **Build** lists in `CLAUDE.md`.

## Overall: **94%**

How to calculate it: each phase is worth 33.3% of the project, and each step inside a phase is an equal share of that phase.
Overall = (Phase 1 % + Phase 2 % + Phase 3 %) ÷ 3, rounded to a whole number.

| Phase | Who | Status | Steps done | Phase % | Finished on |
|---|---|---|---|---|---|
| 1 | Umer (finished by Abbas) | Done | 12 / 12 | 100% | 2026-12-11 |
| 2 | Haris (done by Abbas) | Done — merged into `main` | 6 / 6 | 100% | 2026-12-11 |
| 3 | Abbas | Development done and merged into `main` (team approved); only the release (step 6) is left | 5 / 6 | 83% | — |

Status values: `Not started` · `In progress` · `Done` · `Waiting for Phase N`

---

## Phase 1 — Umer: Foundation + practice session
- [x] 1. Project setup (Expo, TS strict, Expo Router, all packages, config files, dev build runs)
- [x] 2. Every file from master plan §3 exists (placeholders + final props)
- [x] 3. Contracts: `src/types/*`, `src/config/tracks.ts`, `env.ts`
- [x] 4. Theme (`src/theme/*`, full §4.6 API)
- [x] 5. Basic UI components (ScreenContainer, BigButton, PictureCard, MicButton, ProgressDots, working ParentalGate)
- [x] 6. Services: Supabase + migrations/RLS + mocks + local-first sync + mock children per track
- [x] 7. Speech: TTS + on-device STT + volume + calibrate
- [x] 8. Engine + unit tests (evaluator, adaptive, frustration, sessionPlanner, mastery)
- [x] 9. Stores (auth, child, settings, session)
- [x] 10. Starter content (seed words, §4.5 API)
- [x] 11. Session screen: full loop works
- [x] 12. Navigation: redirect logic, layouts, Home placeholder with Play

## Phase 2 — Haris: Child world, content, rewards, calm, parent area
- [x] 1. Full content library (fetch-cards script, images, words, categories, 10 levels)
- [x] 2. Child components (VisualSchedule, LevelNode, LevelMap, StickerTile, SproutGrowth, StarBurst, BreathingBubble, StatCard)
- [x] 3. Rewards logic (stars, stickers, Sprout growth, level unlocks)
- [x] 4. Child screens (home, levels, stickers, profile, reward, calm)
- [x] 5. Parent area (dashboard, children, child detail, settings, account)
- [x] 6. Tests (rewards + content integrity)

## Phase 3 — Abbas: Onboarding, look & feel, real backend, release
- [x] 1. Auth screens (sign-up, sign-in, forgot-password)
- [x] 2. Onboarding (11 screens + store/steps/strings)
- [x] 3. Design system polish (Mascot, MouthGuide, Celebration, AnimatedBackground, ChoiceTile, upgraded components, assets)
- [x] 4. Go live on real Supabase + offline test
- [x] 5. Final HCI sweep on every screen
- [ ] 6. Release: APK on 2 phones + demo rehearsal

---

## Work log
Newest at the top. One line per push: `YYYY-MM-DD HH:MM · who · what was done · commit hash`

2026-12-29 · Ibrahim · Added the showcase on `docs/showcase`: README ordered by the graded aspects, HCI evidence, cognitive walkthrough (draft, team check open), website in `site/` and app screenshots in `docs/media/`. No app code changed. The walkthrough found five new open problems (W1 to W5).
2026-12-28 · Codex · Merged the practice games and Android demo workflow into `main` and added the repository instructions. TypeScript passed. Jest passed 168 tests and skipped 6.
2026-12-22 · Added Home → Games with Monkey Swing, Word Train and Treasure Hunt. Each has four sequential levels with track-specific word decks, speech scoring, and grown-up assistance. Wins are saved per child on this device. TypeScript, ESLint, 174 tests (including local Supabase), and web and Android bundle exports passed.
2026-12-22 · Interactive practice update. Added 20 illustrated words, Market Morning and Travel Treasures (levels 11–12), spoken word previews on the level map, and card entry and success animations with reduced-motion support. Added a phone-width web layout and `npm run web`. All 172 tests passed against local Supabase, including progress writes for levels 11 and 12. Apply `0003_extend_levels.sql` to the team's hosted database before deploying this update there. The earlier APK predates these additions.
2026-12-22 · Android offline demo APK built from release/android-demo with mock data and real speech enabled. GitHub Actions installed and launched it on an Android 15 emulator and verified the app stayed in the foreground with no reported AndroidRuntime crash. [Build and emulator results](https://github.com/umer-tahir1/HCI_PROJECT_SPEECH_LISPER_THERAPY/actions/runs/50871897816). Live-backend APK, installation on two physical phones and the full demo rehearsal remain open.
2026-12-21 · Release check on main at 954fe36. TypeScript and ESLint passed. Jest passed 166 tests and skipped 5 live tests. Android production JS and assets exported successfully. The signed APK, two-phone installation and demo rehearsal remain open.
2026-12-16 · Abbas · Team approved the review: `haris/phase-2` merged into `main`, then `abbas/phase-3`. Step 6 (APK + demo) still to do · see git log

2026-12-12 · Abbas · Voice setting now works (female/male Google voice stored on the phone, pitch fallback on other phones; tests); soft background music (looping music-box tune from make-sounds.mjs) in the child's world when Music is on: fades in/out, silent in sessions, Calm, the grown-up area and the background. Checked on phone with Zara. Phase 3 handoff note written · see git log

2026-12-12 · Abbas · HCI sweep: contrast ≥4.5:1 in both palettes (lowest 4.64), no red/✗/buzzer, all touchables labelled; tested 1.3× text + Reduce Motion on phone (0 moving pixels). Fixes: Me screen scrolls, button labels stay one line, smaller session card with large text, add-a-child returns to Home so the grown-up area locks again, calibration wording. · see git log

2026-12-11 · Abbas · Phase 3 step 4: live on real Supabase (USE_MOCKS=false): sign-up → onboarding (Ali, 1-5, autism) → session → reward → dashboard, all rows checked in Supabase; offline (Wi-Fi + data off) reload, session and reward work, synced ~20 s after reconnect; second child Zara (lisp) bright with lisp words; fixes: sparkles moved off titles, no Back on Privacy after sign-up · see git log

2026-12-11 · Abbas · Phase 3 step 3: animated Mascot (6 moods + badges), MouthGuide (s snake / z bee / th tongue), confetti Celebration, floating AnimatedBackground, squishy BigButton + light haptics, PictureCard state animations, mic invite ring, restyled ParentalGate, 3D animal avatars, soft generated sounds (scripts/make-sounds.mjs); all respect motion and sound settings; checked on phone · see git log

2026-12-11 · Abbas · Phase 3 step 2: onboarding (splash, welcome, privacy, child name + animal, age, track, sensory from track defaults, interests, mic calibration, gate intro, ready saves the child); Add a child in the grown-up area; checked on phone with Ali (autism) and Zara (lisp) · see git log

2026-12-11 · Abbas · Phase 3 step 1: sign-up, sign-in and forgot-password screens with kind tips (no red), next-key flow, show/hide password; checked on phone · see git log

2026-12-11 · Abbas · Phase 2 HCI sweep: Home button 88 dp for ages 1-5, spoken intros and Calm voice respect Sounds off, whole-number chart scale; sign out checked; handoff note written · see git log

2026-12-11 · Abbas · Phase 2 step 6 tests: content integrity (every level word exists with an image file, lisp words contain s/z/th, enough words per level on every track, 10 levels/categories), rewards (13), parent dashboard helpers (6), settings changed in the parent area reach the next session (3). 145 pass · see git log

2026-12-11 · Abbas · Phase 2 step 5 parent area (behind the gate): dashboard (headline, stat cards, said-clearly meters per sound with 'not practised yet', 7-day minutes bar chart with tap-to-read, disclaimer), children (play as / details), child/[id] (stats, mastered words, words to practise), settings (every ChildSettings field, track change and reset with confirm steps), account (privacy, disclaimer, sign out with confirm). Checked on phone: soft colours + grown-up decides carried into the next session; Ali (autism) session -> new stickers + level 2 -> sticker book and level map updated; track change and reset. Session screen: card shrinks while the grown-up buttons show · see git log

2026-12-11 · Abbas · Phase 2 step 4 child screens: Home (Sprout, level, schedule preview, 3 choices: Play / Levels / Me, grown-ups button, spoken greeting for ages 1-5), Levels (garden path map, tap a level to see its words, Play on the current one), Me (avatar, name, Sprout, stars, stickers), Stickers (book by category, 3 per row, grey word on locked ones), Reward (praise, StarBurst, Sprout grows, new stickers, level opened, all spoken), Calm (src/features/calm: breathing bubble with spoken breaths, I am ready goes back). Checked on phone with Mia: Home -> Play -> session -> Reward, fast taps -> Calm -> back to the same session. Mock lisp child now opens level 3 consistently (mocks/index.ts) · see git log

2026-12-11 · Abbas · Phase 2 step 3 rewards logic (src/features/rewards): Sprout stage from mastered words (0/3/8/15/25/40), sticker book pages per category for the child's track, level map states (level 1 always open), total stars, kind praise, rewardView for the Reward screen (spoken summary), useChildProgress hook; 13 tests · see git log

2026-12-11 · Abbas · Phase 2 step 2 child components: VisualSchedule (pictures, current step outlined), LevelNode/LevelMap (garden path by stage, locks, stars), StickerTile (silhouette until won), SproutGrowth (6 stages, grows with animateTo), StarBurst (stars pop in; fade or still when motion is reduced/off), BreathingBubble (4 s in / 4 s out), StatCard; reward pictures in assets/rewards via fetch-cards. Session screen (Phase 1 file): mascot beside the status line and medium card on phones under 860 dp so nothing overlaps · see git log

2026-12-11 · Abbas · Phase 2 step 1 content library: fetch-cards.mjs downloads 152 Fluent Emoji 3D cards (MIT); words.ts (152 words, 10 categories, s/z/th tagged), categories.ts, levels.ts (10 levels seed/sprout/bloom, 8+ words per list), images.ts; content integrity tests; checked on phone (Mia's lisp session shows new cards) · see git log

2026-12-11 · Abbas · Phase 2 started (Abbas is doing Haris's phase), branch `haris/phase-2` created from `main` · see git log

2026-12-11 · Abbas · Phase 1 marked Done; `umer/phase-1` merged into `main` · see git log

2026-12-11 · Abbas · Phase 1 finished: real Supabase checked (migrations 0001 + new 0002 grants applied; live test: sign up → profile row, create child + settings, session + attempt synced, signed-out and second parent see nothing — 5/5 pass); voice recognition checked on a phone by Abbas. Fixes: `0002_grants.sql` (table privileges for `authenticated`), speech uses any installed offline English model (en-GB if en-US missing) and asks Android to download one, a speech error now needs a grown-up for one word only (not the whole session), assist buttons wrap. Tests 115 pass, tsc + eslint clean · 5596d50
2026-12-10 · Abbas · Dev build: `npx expo run:android` builds and installs on a Xiaomi (Android 13); Home with Play shows. Phone check on mocks: lisp/autism/both/general sessions run to Reward with different words, word counts and visuals; fast taps open Calm and "I am ready" resumes the same word; hold-to-stop exits. Fixes: Expo Go no longer crashes (MMKV and speech modules load only when present, `src/services/runtime.ts`), duplicate `app.json` plugins removed, `expo-dev-client` added, live Supabase test added · local commit

2026-12-10 · Umer · Step 11 session screen: React-free controller (speak → listen → score → feedback → retry/help/next, Calm via silence or rapid taps, parent assist + fallback, press-and-hold exit, autosave per attempt, review words) + 24 end-to-end tests on mocks; Android bundle OK. Not yet run on a device · see git log
2026-12-10 · Umer · Step 12 navigation: root layout (fonts, providers, bootstrap), §4.7 redirect, all group layouts, gated (parent), placeholder Home/Calm/Reward; `expo export --platform android` bundles OK · see git log
2026-12-10 · Umer · Step 9 stores: auth/child/settings/session wired to services, useBootstrap hook, tests · see git log
2026-12-10 · Umer · Step 6 services: local-first repos (MMKV) + offline sync queue, Supabase client/auth/remote, migration 0001 (7 tables + RLS), mocks with 4 seeded children + history, services/index. Migration NOT yet applied and real services NOT yet tested on live Supabase (needs keys) · see git log
2026-12-10 · Umer · Step 7 speech: tts.ts (expo-speech, speakSyllables), stt.ts (on-device first, online only if allowed, onVolume, calibrate, no recording) + helper tests. Native behaviour NOT yet tested on a device · see git log
2026-12-09 · Umer · Step 8 engine: evaluator (lisp patterns, track thresholds), adaptive, frustration, mastery, sessionPlanner + 37 unit tests · see git log
2026-12-09 · Umer · Step 10 starter content: 13 words, levels 1–2, Fluent Emoji 3D images (MIT), §4.5 API + tests · see git log
2026-12-09 · Umer · Step 5 UI components: ScreenContainer, BigButton, PictureCard (5 states, no red), MicButton (volume ring), ProgressDots, working ParentalGate (adult question) + tests · see git log
2026-12-09 · Umer · Step 4 theme (bright+soft palettes, tokens, useTheme, contrast tests), minimal stores, jest working (types, @react-native/jest-preset) · see git log
2026-12-09 · Umer · Step 2 placeholders: all routes, layouts, UI + child components with final props, stubs for every §3 file; eslint pinned to v9 · see git log
2026-12-09 · Umer · Step 3 contracts: src/types/*, src/config/tracks.ts, env.ts · see git log
2026-12-09 · Umer · Step 1 project setup (Expo SDK 58, all packages, configs; android build not yet verified, no SDK) · see git log
2026-12-09 · Umer · Phase 1 started, branch umer/phase-1 created · cade1f0

---

## Handoff notes
When you finish a phase, write here: what is done, what is not done or has known issues, any earlier-phase files you edited, and anything the next person must know (for example: "Supabase keys were shared privately; put them in `.env`").

### Phase 1 → Phase 2 (Umer started it, Abbas finished it — 2026-12-11)

**Status.** All 12 steps are built. `umer/phase-1` is merged into `main` (2026-12-11). Phase 2 starts from `main`.

**Done-when list (CLAUDE.md, Phase 1)**
- [x] `npx expo run:android` builds; the app opens to Home with Play (Xiaomi, Android 13).
- [x] A full session works on mocks for lisp, autism, both and general, with different words, word counts and visuals (checked on the phone).
- [x] Calm and Reward: fast tapping opens Calm on the phone and "I am ready" goes back to the same word; finishing opens Reward with the summary. *Staying silent* opens Calm in the automated tests; it was not separately checked with the real microphone.
- [x] Real Supabase: tables and RLS created, real services tested once (`__tests__/supabase.live.test.ts`, 5/5).
- [x] Engine unit tests, `tsc` and `jest` pass (115 tests).
- [x] Merged into `main`.

**What you need to know**
- **Run it:** mocks are on by default (`.env`: `EXPO_PUBLIC_USE_MOCKS=true`). Copy `.env.example` to `.env`. Supabase keys are shared privately.
- **Expo Go** works on mocks with the scripted pretend child (`EXPO_PUBLIC_REAL_SPEECH=false`). The real microphone needs the dev build (`npx expo run:android`), because Expo Go has no speech-recognition or MMKV module. `src/services/runtime.ts` detects that and falls back (memory storage, no recogniser).
- **Real microphone:** set `EXPO_PUBLIC_REAL_SPEECH=true`. Recognition is on-device only (voice never leaves the phone) unless the parent turns on `allowOnlineSpeech`. The phone needs an offline English speech model; the app uses any installed English one (e.g. en-GB) and otherwise asks Android to download it. Without a model, a grown-up answers that word with the Said it / Close / Try again buttons and the mic is tried again on the next word.
- **Supabase:** run `supabase/migrations/0001_init.sql` **and** `0002_grants.sql` (new projects do not grant table access to signed-in users by themselves). "Confirm email" was turned off in the test project for the live test. Run the live test with `SUPABASE_LIVE_URL=… SUPABASE_LIVE_ANON_KEY=… npx jest supabase.live`.
- **Building on Windows:** the Android SDK's ninja 1.10 fails on this project's long paths. Replace `%LOCALAPPDATA%\Android\Sdk\cmake\3.22.1\bin\ninja.exe` with ninja 1.12+ (long paths must be on in Windows). Use JDK 17 for `JAVA_HOME`.

**Known issues (small, mostly for Phase 3 polish)**
- Session screen: the sprout overlaps the progress dots; the status text overlaps the mic ring; the grown-up buttons overlap the bottom of the picture card.
- Starter content is tiny (13 words), so some sessions are shorter than the track's `wordsPerSession`. Phase 2 replaces it.
- Metro warns about a require cycle: `services/index.ts → speech/stt.ts → store/settingsStore.ts → services/index.ts`. Harmless today.
- On Xiaomi phones the system shows "Silent mode is on" and the volume panel when listening starts (the speech service mutes its beep).
- Phase 3, calibration screen: trigger the offline model download there (`androidTriggerOfflineModelDownload`) so it never pops up during a session.

**Earlier-phase files changed while finishing Phase 1:** `src/services/speech/stt.ts`, `src/services/speech/sttHelpers.ts`, `src/services/local/kv.ts`, `src/services/runtime.ts` (new), `src/features/session/controller.ts`, `src/features/session/SessionScreen.tsx`, `app.json`, `package.json`, `supabase/migrations/0002_grants.sql` (new), tests in `__tests__/`. No contract (types, tracks, content API, theme API, routes, props) was changed.

### Phase 2 → Phase 3 (Haris's phase, done by Abbas — 2026-12-11)

**Status.** All 6 steps are built, tested and pushed on `haris/phase-2`, and merged into `main` on 2026-12-16 after the team approved it.

**Done-when list (CLAUDE.md, Phase 2)** — all checked on a Xiaomi phone (Android 13) with the dev build, on mocks with the scripted child:
- [x] Home → Play → session → Reward works; the sticker book and level map update. Lisp child (Mia) and autism child (Ali): Ali's 2nd session turned *dog* and *ball* into stickers and opened level 2; both showed in the sticker book and on the map.
- [x] Calm-Down Mode opens from a session (fast taps) and "I am ready" returns to the same session.
- [x] The dashboard shows mock stats. Soft colours and "Grown-up decides" changed the next session on the phone; voice speed, adaptive off and grown-up mode are also covered by `__tests__/settingsEffect.test.ts`.
- [x] HCI checklist (§7) swept on every Phase 2 screen (see notes below).
- [x] `tsc`, `eslint` and `jest` pass (145 tests, 5 live tests skipped). [x] Merged into `main` (2026-12-16, after team approval).

**What is where**
- Content: `src/content/*` (152 words, 10 categories, 10 levels), pictures in `assets/cards/` and `assets/rewards/`, both from `node scripts/fetch-cards.mjs` (Microsoft Fluent Emoji 3D, MIT). To add a word: add it to `CARDS` in the script, run it, then add it to `words.ts`, `images.ts` and a level.
- Child world: `src/components/child/*`, `src/features/rewards/` (Sprout stage = mastered words 0/3/8/15/25/40; stickers = mastered words), `src/features/calm/`, `src/features/child/` (shared header, spoken intros, avatar emoji), screens in `app/(child)/`.
- Parent area: `src/features/parent/` + `app/(parent)/*`, behind the Parental Gate. Settings edit the playing child, or another child via `?childId=`.

**For Phase 3 (Abbas)**
- **Avatars:** `src/features/child/avatar.ts` maps avatar ids to emoji for now. When `assets/avatars/` exists, only that file needs to change.
- **Adding a child** is not in the parent area: the Children screen says it happens in onboarding.
- **Voice setting:** Settings saves `voice` (female/male), but `src/services/speech/tts.ts` does not use it yet (it was not used in Phase 1 either). Pick a matching voice there.
- **Mascot:** still the Phase 1 placeholder. In the session it now sits next to the status text (small).
- **Level map and Hick's Law:** the map can show up to 10 open levels. Only the current one is highlighted and has Play; the rest only show their words and stars.
- **Real microphone:** for testing on mocks set `EXPO_PUBLIC_REAL_SPEECH=false` (scripted child). It is back to `true` in my `.env`.
- **Dev build only:** Expo's grey floating dev button sits over the top-right corner (the grown-ups button). It does not exist in a release build.

**Earlier-phase files changed in Phase 2 (kept small):**
- `src/features/session/SessionScreen.tsx`: mascot beside the status line, mouth picture beside its tip, smaller card on phones under 860 dp and while the grown-up buttons show, so nothing overlaps.
- `src/services/mocks/index.ts`: the mock lisp child opens level 3 too, so the mock level data follows the real rules.
- Tests: `__tests__/session.test.ts` now uses the full library instead of the 13 starter words.
- No contract (`src/types/*`, `tracks.ts`, content API, theme API, routes, props) was changed.

### Phase 3 status for the team (Abbas — 2026-12-12)

**Status.** Steps 1–5 are built, tested on a Xiaomi phone (Android 13) and pushed on `abbas/phase-3`. **Step 6 (APK build on 2 phones + demo rehearsal) is not done yet**: the team reviews the branch first. The team reviewed it and on 2026-12-16 `haris/phase-2` was merged into `main`, then `abbas/phase-3`.

**Done-when list (CLAUDE.md, Phase 3)**
- [x] Sign up → onboard (Ali, 1-5, autism) → session → reward → parent dashboard with real data in Supabase (rows checked: profile, child, settings, sessions, attempts, word and level progress).
- [x] A second child on the Lisp track (Zara) gets lisp words and thresholds and the bright UI.
- [x] Works offline after login (Wi-Fi and data off: reload, session, reward) and syncs about 20 s after reconnecting.
- [x] HCI checklist on every screen: contrast ≥ 4.5:1 in both palettes (lowest 4.64), no red/✗/buzzer, every touchable has a label and role, large phone text (1.3×) fits, Reduce Motion makes the app still.
- [ ] APK installed on 2 phones and the demo runs. *(step 6; team review approved December 16)*
- [x] `tsc`, `eslint` and `jest` pass (166 tests, 5 live tests skipped). [x] Merged into `main` (2026-12-16).

**How to run this branch**
- `git clone` / `git checkout abbas/phase-3`, `npm install`, copy `.env.example` to `.env` and fill in the Supabase URL and anon key (shared privately, never commit `.env`).
- Real backend: `EXPO_PUBLIC_USE_MOCKS=false`. Real microphone: `EXPO_PUBLIC_REAL_SPEECH=true`. Mocks still work with `USE_MOCKS=true`.
- A dev build is needed (`npx expo run:android`, see the Phase 1 notes for the Windows ninja/JDK fix), then `npx expo start --dev-client`.
- Supabase test account: `soundsprout.test1@example.com` with children Ali (autism, 1-5), Zara (lisp, 6-10) and Sam (both, 6-10). Ask Abbas for the password. "Confirm email" is off in the Supabase project, so new sign-ups go straight in. The test account can be deleted before the real demo.

**What is where**
- Auth: `app/(auth)/*`, shared pieces in `src/features/onboarding/AuthUi.tsx` and `validate.ts` (kind tips, never red).
- Onboarding: `app/(onboarding)/*` + `src/features/onboarding/` (`steps.ts` order and defaults, `onboardingStore.ts`, `strings.ts` for every text and spoken line, `OnboardingUi.tsx` frame with dots, Back, "Hear it again"). "Add a child" in the grown-up Children screen reuses it without privacy and gate intro.
- Look and feel: `src/components/ui/*`. Sounds: `assets/sounds/` made by `node scripts/make-sounds.mjs` (soft sine chimes and the music loop, no files from the internet). Pictures and animal avatars: `node scripts/fetch-cards.mjs` (Fluent Emoji 3D, MIT). `src/components/ui/feedback.ts` has `playSound` (respects Sounds) and `tapFeel` (haptics only on full animation).
- Music: `src/features/child/useBackgroundMusic.ts`, used once in `app/(child)/_layout.tsx`.
- Voice setting: `src/services/speech/voices.ts` picks a Google voice by name (female `en-us-x-sfg…`, male `en-us-x-iom…`, offline voices first); other speech engines get a higher/lower pitch instead.

**Decisions to know about**
- **No Lottie files:** the team agreed to animate the Fluent 3D pictures with reanimated instead (Mascot moods, Celebration uses fast-confetti, sparkles when motion is reduced). Lottie is installed if someone wants to add files later.
- **Music** is off by default for the autism and both tracks (`src/services/defaultSettings.ts`) and on for lisp and general. It never plays while the microphone listens.
- `baselineVolume` from calibration is saved but nothing uses it yet (the spec only asks for saving it). If microphone permission is refused, the child is set to "Grown-up decides".

**Known issues**
- Dev build only: many quick reloads can make Supabase drop the login (the refresh token gets used twice); just sign in again. Expo's grey dev button covers the grown-ups button corner; it is not in a release build.
- Metro warns about require cycles `services/index → speech/stt|tts → settingsStore → services/index`. Harmless (the store is read only when speaking or listening).
- `src/components/child/LevelMap.tsx` has a stray local space edit on Abbas's PC that is intentionally not committed.

**Earlier-phase files changed in Phase 3 (kept small):**
- `app/(parent)/children.tsx`: "Add a child" button (starts onboarding in add mode). `app/(parent)/index.tsx`, `app/(child)/home.tsx`, `app/(child)/profile.tsx`: 3D avatar pictures; Me screen scrolls with large text.
- `app/(child)/reward.tsx`: confetti Celebration. `src/features/calm/CalmScreen.tsx`: soft calm chime at the start. `app/(child)/_layout.tsx`: background music hook.
- `src/features/session/SessionScreen.tsx`: smaller card when the phone uses large text.
- `src/features/child/avatar.ts` (+ new `AvatarPicture.tsx`): avatar pictures. `src/services/speech/tts.ts` (+ new `voices.ts`): uses the Voice setting; the `TtsService` contract is unchanged.
- `scripts/fetch-cards.mjs`: extra pictures (mouth guide, mascot badges) and animal avatars.
- No contract (`src/types/*`, `tracks.ts`, content API, theme API, routes, component props) was changed.
