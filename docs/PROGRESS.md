# SoundSprout — Progress

> **Update this file as you go.** Tick a box as soon as a step is finished, recalculate the percentages, add a line to the **Work log**, and include the change in your next push.
> The steps match the **Build** lists in `CLAUDE.md`.

## Overall: **67%**

How to calculate it: each phase is worth 33.3% of the project, and each step inside a phase is an equal share of that phase.
Overall = (Phase 1 % + Phase 2 % + Phase 3 %) ÷ 3, rounded to a whole number.

| Phase | Who | Status | Steps done | Phase % | Finished on |
|---|---|---|---|---|---|
| 1 | Umer (finished by Abbas) | Done | 12 / 12 | 100% | 2026-12-11 |
| 2 | Haris (done by Abbas) | Done | 6 / 6 | 100% | — |
| 3 | Abbas | Waiting for Phase 2 | 0 / 6 | 0% | — |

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
- [ ] 1. Auth screens (sign-up, sign-in, forgot-password)
- [ ] 2. Onboarding (11 screens + store/steps/strings)
- [ ] 3. Design system polish (Mascot, MouthGuide, Celebration, AnimatedBackground, ChoiceTile, upgraded components, assets)
- [ ] 4. Go live on real Supabase + offline test
- [ ] 5. Final HCI sweep on every screen
- [ ] 6. Release: APK on 2 phones + demo rehearsal

---

## Work log
Newest at the top. One line per push: `YYYY-MM-DD HH:MM · who · what was done · commit hash`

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

### Phase 2 → Phase 3 (Haris writes)
_Not yet._
