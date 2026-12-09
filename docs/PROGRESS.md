# SoundSprout — Progress

> **Update this file as you go.** Tick a box as soon as a step is finished, recalculate the percentages, add a line to the **Work log**, and include the change in your next push.
> The steps match the **Build** lists in `CLAUDE.md`.

## Overall: **31%**

How to calculate it: each phase is worth 33.3% of the project, and each step inside a phase is an equal share of that phase.
Overall = (Phase 1 % + Phase 2 % + Phase 3 %) ÷ 3, rounded to a whole number.

| Phase | Who | Status | Steps done | Phase % | Finished on |
|---|---|---|---|---|---|
| 1 | Umer | In progress | 11 / 12 | 92% | — |
| 2 | Haris | Waiting for Phase 1 | 0 / 6 | 0% | — |
| 3 | Abbas | Waiting for Phase 2 | 0 / 6 | 0% | — |

Status values: `Not started` · `In progress` · `Done` · `Waiting for Phase N`

---

## Phase 1 — Umer: Foundation + practice session
- [ ] 1. Project setup (Expo, TS strict, Expo Router, all packages, config files, dev build runs)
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
- [ ] 1. Full content library (fetch-cards script, images, words, categories, 10 levels)
- [ ] 2. Child components (VisualSchedule, LevelNode, LevelMap, StickerTile, SproutGrowth, StarBurst, BreathingBubble, StatCard)
- [ ] 3. Rewards logic (stars, stickers, Sprout growth, level unlocks)
- [ ] 4. Child screens (home, levels, stickers, profile, reward, calm)
- [ ] 5. Parent area (dashboard, children, child detail, settings, account)
- [ ] 6. Tests (rewards + content integrity)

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

### Phase 1 → Phase 2 (Umer writes)
_Not yet._

### Phase 2 → Phase 3 (Haris writes)
_Not yet._
