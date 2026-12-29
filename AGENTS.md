# SoundSprout — Agent Instructions

React Native (Expo + TypeScript + Expo Router) speech-practice app for kids with lisping and/or autism. Backend: Supabase. Voice never leaves the phone.

## How we build: 3 phases, one after another

We build **in order, not in parallel**. Each phase has **one person and one target**. When a phase is done, it is pushed to GitHub `main`. The next person pulls `main` and starts from there.

| Phase | Who | Target | Share |
|---|---|---|---|
| **1** | **Umer** | Foundation + a working practice session (app speaks → child speaks → app listens → gentle feedback) | ~33% |
| **2** | **Haris** | Full word library + the child's world (home, levels, rewards, stickers, Calm-Down Mode) + parent area | ~33% |
| **3** | **Abbas** | Sign-up/onboarding, full look & feel (animations, mascot, sounds), switch to real backend, APK + demo | ~33% |

## Files loaded automatically every session
These two files are imported below, so they are always in context. You do not need to open them yourself.
- `docs/00_MASTER_PLAN.md`: the technical reference (what the app is, stack, file paths, contracts, Supabase, HCI checklist).
- `docs/PROGRESS.md`: how much is done, the work log and the handoff notes.

@docs/00_MASTER_PLAN.md
@docs/PROGRESS.md

## Before doing anything
1. Ask your human which phase you are working on, unless they already said.
2. Check `docs/PROGRESS.md`. The phases before yours must be marked **Done**. If they are not, stop and tell your human.
3. Pull the latest `main`. Run the app and check that the earlier phases' **Done when** lists still work.
4. Use the master plan for: what the app is (§0), tech stack (§2), file paths (§3), shared contracts (§4), Supabase (§5), HCI checklist (§7), commit style (§8), demo script (§10).
5. Work on **only your phase** below. Read the **Handoff notes** in `docs/PROGRESS.md` from the person before you.
6. Tell your human in one or two lines which step you will start with (the first unticked step of your phase in `docs/PROGRESS.md`).

**This file overrides the master plan** on who does what and when. Ignore these parts of the master plan: §1 roles, the owner names in §3 (the file paths still apply), §6 parallel-work rules, §9 milestones, and its links to `docs/DEV_*.md`. Those files are not used.

## Golden rules (every phase)
- **Do not change a contract** without asking your human first. The contracts are: `src/types/*`, `src/config/tracks.ts`, the content API (§4.5), the theme API (§4.6), the navigation routes (§4.7) and the component props (§4.4). Later phases depend on them.
- **Keep the file paths from master plan §3.** Never rename, move or delete them. New files go inside the folder for your area (for example `src/components/child/NewThing.tsx`).
- **Don't break earlier phases.** Edit an earlier phase's file only when your target needs it. Keep the change small and write it in your handoff note.
- **Packages:** Phase 1 installs everything in master plan §2 (`npx expo install`). In Phases 2–3, ask your human before adding any package.
- Use `useTheme()` tokens. No hard-coded colors or sizes. No red. No ✗. No buzzers.
- Follow the HCI checklist (master plan §7) on every screen.
- Never store or upload audio or speech transcripts.
- Build against mocks (`EXPO_PUBLIC_USE_MOCKS=true`) until Phase 3 step 4.
- If something is unclear or missing, stop and ask. Do not guess.
- **Before saying a phase is done:** `npx tsc --noEmit` and `npx jest` pass, every item in your **Done when** list works, `docs/PROGRESS.md` shows the phase as **Done** with your handoff note, and your branch is merged into `main` and pushed.

## Save & push often (every phase)
The remote is `origin` on GitHub. You have standing permission to commit and push to your phase branch.

- **Work on one branch per phase:** `umer/phase-1`, `haris/phase-2` or `abbas/phase-3`. Create it from the latest `main` at the start of your phase.
- **Commit and push after about every 4–5 minutes of work, or as soon as a meaningful chunk of code is written**, whichever comes first. A meaningful chunk is a finished file, a finished component or screen, a passing test, or a finished step. Don't sit on a lot of unpushed code.
- **Before each push:**
  1. Update `docs/PROGRESS.md`: tick finished steps, recalculate the percentages, and add a **Work log** line.
  2. Run `npx tsc --noEmit` if the project exists yet. If it fails, still push to your branch, but write "WIP, typecheck failing" in the commit message.
  3. Commit with a short message like `feat(session): add listen step`.
  4. Run `git push -u origin <your-branch>`.
- **Never commit** `.env`, keys or `node_modules`.
- **`main` must always run.** Merge your branch into `main` and push only when your phase's **Done when** list passes (or when your human asks). The next person starts from `main`.

---

## Phase 1 — Umer: Foundation + the practice session works

**Starts from:** an empty repo.
**Target:** The app runs on an Android dev build. A child can do a **full practice session** on mocks for every track: the app shows a picture card and speaks the word, the child speaks, the app listens on the phone, scores the attempt and gives gentle feedback, then moves on to the next word.

### Build
1. **Project setup.** Create the app with `npx create-expo-app@latest`, using TypeScript strict and Expo Router. Install every package in master plan §2. Add the config files: babel (reanimated plugin), `jest.config.js` (jest-expo), eslint, prettier, `eas.json`, `.env.example` and `.gitignore`. In `app.json`, add the microphone permission and the `expo-speech-recognition` plugin. Use a dev build (Expo Go will not work).
2. **Every file in master plan §3 exists.** Routes not built in this phase are simple placeholder screens. Every component in §4.4 exists with its **final props** and a simple body, so Phases 2–3 only fill in the body.
3. **Contracts.** Write `src/types/*` exactly as in §4.1, §4.3 and §4.4. Write `src/config/tracks.ts` with the full table in §4.2, plus `src/config/env.ts`.
4. **Theme (`src/theme/*`).** Build the full §4.6 API: bright and soft palettes, Baloo 2 and Nunito fonts, spacing, radius, touch sizes by age band, and motion settings that follow the child's settings and the phone's Reduce Motion. There is no red token. Phase 3 may tune the values but not the API.
5. **Basic UI components for the session.** These must work and be accessible, but can be simple (Phase 3 adds animation): `ScreenContainer`, `BigButton`, `PictureCard` (all 5 states), `MicButton` (a simple volume ring is fine), `ProgressDots`, and a **working** `ParentalGate` (for example press-and-hold, or a simple adult question). `Mascot`, `MouthGuide`, `Celebration`, `AnimatedBackground` and `ChoiceTile` can stay static placeholders.
6. **Services.**
   - Supabase client, auth and repos.
   - `supabase/migrations` with all 7 tables and RLS (§5).
   - Mocks for every service, with `src/services/index.ts` choosing real or mock from `EXPO_PUBLIC_USE_MOCKS`.
   - Saves go to the phone first (MMKV), then an offline sync queue uploads them.
   - **Mock data:** one parent and one child for each track (lisp, autism, both, general), so Phase 2 can work without onboarding.
7. **Speech.** `tts.ts` uses expo-speech (rate, `speakSyllables`). `stt.ts` uses expo-speech-recognition on-device, and uses online recognition only if `allowOnlineSpeech` is on. It also provides `onVolume` and `calibrate`. Nothing is recorded or saved.
8. **Engine (`src/engine/*`) with unit tests.**
   - `evaluator`: similarity score and detected issue (`s_as_th`, etc.), and respects `lispSubstitutionIsCorrect`.
   - `adaptive`
   - `frustration`: uses `calmTriggerScore` per track.
   - `sessionPlanner`: warmup → practice → break → reward, with words ordered by the child's interests.
   - `mastery`
9. **Stores.** `authStore`, `childStore`, `settingsStore` and `sessionStore` (which holds `lastSummary`).
10. **Starter content.** `src/content/index.ts` with the exact §4.5 API and a small seed (levels 1–2, about 12 words, simple images) so sessions can run. Phase 2 replaces it with the full library.
11. **Session screen** (`app/(child)/session/index.tsx` + `src/features/session/`). It runs the full loop with:
    - the Visual Schedule at the top (Phase 2's placeholder for now)
    - the mic always in the same spot
    - press-and-hold to exit
    - an autosave after every attempt
    - parent assist mode (the parent taps the result)
    - track-specific words and thresholds

    Frustration → `router.push('/(child)/calm')`. End of session → `router.replace('/(child)/reward')` with `lastSummary` set.
12. **Navigation.**
    - `app/index.tsx` redirect logic as in §4.7.
    - All `_layout.tsx` files.
    - `(parent)/_layout.tsx` shows the ParentalGate first.
    - The placeholder Home has a **Play** button that opens the session.

### Done when
- [ ] `npx expo run:android` builds. The app opens to the placeholder Home with a Play button.
- [ ] A full session works on mocks for lisp, autism, both and general. Words, thresholds and pacing differ by track.
- [ ] Staying silent or tapping fast opens the Calm placeholder. Finishing a session opens the Reward placeholder showing the summary.
- [ ] Real Supabase: tables and RLS are created. Real services were tested once (sign up, create child, log an attempt).
- [ ] Engine unit tests pass. `tsc` and `jest` pass. Pushed to `main`. Handoff note written.

---

## Phase 2 — Haris: Child world, content, rewards, calm mode, parent area

**Starts from:** Phase 1 on `main`.
**Target:** Everything the child sees around the session (the full word library, home, level map, rewards, stickers, Calm-Down Mode), plus the parent dashboard and settings. Works on mocks.

### Build
1. **Full content library.**
   - `scripts/fetch-cards.mjs` downloads Microsoft Fluent Emoji 3D PNGs (MIT license) into `assets/cards/`.
   - `src/content/`:
     - `words.ts`: all 10 categories, with syllables, level and target sounds.
     - `categories.ts`
     - `levels.ts`: 10 levels across the seed/sprout/bloom stages, each with `wordIds` and `lispWordIds`.
     - `images.ts`
   - This replaces Phase 1's seed content. The §4.5 API stays identical.
2. **Child components** (`src/components/child/`): `VisualSchedule`, `LevelNode`, `LevelMap`, `StickerTile`, `SproutGrowth`, `StarBurst`, `BreathingBubble`, `StatCard`. Fill in the placeholder bodies and keep the same props.
3. **Rewards logic** (`src/features/rewards/`): stars per session, mastered words become stickers, Sprout growth stage, and level unlocks.
4. **Child screens** (`app/(child)/`):
   - `home`: Play, Sprout, schedule preview and the parent icon, with at most 3 choices for the child.
   - `levels`: the level map.
   - `stickers`: the sticker book.
   - `profile`: avatar and name.
   - `reward`: reads `lastSummary` and shows StarBurst, new stickers, Sprout growth and any unlocked level.
   - `calm` (`src/features/calm/`): BreathingBubble, soft background, spoken instructions, and "I'm ready" → `router.back()`.
5. **Parent area** (`app/(parent)/*` + `src/features/parent/`), all behind the ParentalGate:
   - **Dashboard:** accuracy per sound and overall, response time, a minutes-per-day chart (gifted-charts) and calm triggers.
   - **Children:** the list, plus switching between children.
   - **`child/[id]`:** detail for one child.
   - **Settings:** every `ChildSettings` field, track change, and reset data (with a confirm step).
   - **Account:** sign out and the disclaimer.
6. **Tests.** Test the rewards logic and content integrity:
   - every level word exists and has an image
   - every `lispWordIds` word contains s, z or th
   - each level has enough words for a session

### Done when
- [ ] Home → Play → session → Reward works, and the sticker book and level map update. Tested with the lisp and the autism mock children.
- [ ] Calm-Down Mode opens from a session and returns to it.
- [ ] The parent dashboard shows mock stats. Changing a setting (soft visuals, TTS rate, adaptive off, parent assist) changes the next session.
- [ ] The HCI checklist (§7) passes on every Phase 2 screen.
- [ ] `tsc` and `jest` pass. Pushed to `main`. Handoff note written.

---

## Phase 3 — Abbas: Onboarding, look & feel, real backend, release

**Starts from:** Phase 2 on `main`.
**Target:** A new parent can sign up and set up their child through a colorful onboarding. Every screen gets its final animated look. The app runs on the **real Supabase backend**, ships as an APK, and the class demo runs.

### Build
1. **Auth screens** (`app/(auth)/`): `sign-up`, `sign-in`, `forgot-password`, using `services.auth`. Messages are friendly, with no red error styling.
2. **Onboarding** (`app/(onboarding)/*` + `src/features/onboarding/`: `onboardingStore`, `steps`, `strings`). Screens in order:
   - `splash`
   - `welcome`
   - `privacy`: the disclaimer and "your child's voice stays on the phone".
   - `child-name`
   - `age`
   - `track`: lisp / autism / both / not sure.
   - `sensory`: sound, music, animation and visual intensity, with defaults from `tracks.ts`.
   - `interests`
   - `calibration`: asks for mic permission, then `stt.calibrate` sets `baselineVolume`.
   - `gate-intro`
   - `ready`: creates the child with `services.children.create`, then goes to Home.

   Use ProgressDots, at most 4–5 tiles per screen, and spoken plus pictured instructions.
3. **Design system polish** (`src/components/ui/` + assets). Keep the same props on every component:
   - Build out `ChoiceTile`, `Mascot` (Lottie moods), `MouthGuide` (s/z/th), `Celebration` (fast-confetti) and `AnimatedBackground` (default/calm/celebrate).
   - Upgrade `BigButton`, `PictureCard` and `MicButton` with animations, haptics and a live volume ring, and restyle the `ParentalGate`.
   - Add avatars, Lottie files and soft sounds (no buzzers).
   - Respect `theme.motion`, `soundOn` and `musicOn`. Tune theme values if needed, but not the API.
4. **Go live on the real backend.**
   - Set `EXPO_PUBLIC_USE_MOCKS=false`.
   - Run the full flow with the real Supabase backend: sign up → onboard → session → reward → parent dashboard, and confirm the data shows up in Supabase.
   - Test airplane mode after login. The app must work and sync later.
   - Fix integration bugs. Small edits to earlier files are OK; list them in the handoff note.
5. **Final HCI sweep.** Go through every screen from all phases against the master plan §7 checklist: accessibility labels and roles, contrast ≥ 4.5:1, font scaling, Reduce Motion, and no red, ✗ or buzzer anywhere.
6. **Release.** Make an EAS/APK build, install it on 2 Android phones, and rehearse the demo script (master plan §10).

### Done when
- [ ] Sign up → onboard ("Ali, 4 years, Autism") → session → reward → parent dashboard works with **real data in Supabase**.
- [ ] A second child on the Lisp track shows different words and thresholds and a brighter UI.
- [ ] The app works offline after login and syncs when back online.
- [ ] The HCI checklist passes on every screen in the app.
- [ ] The APK is installed on 2 phones and the demo runs without crashes.
- [ ] `tsc` and `jest` pass. Pushed to `main`.

---

## Progress, status and handoff notes
All of these live in **`docs/PROGRESS.md`**. Keep it up to date as you work (see "Save & push often").
